<template>
  <component :is="activeLayout">
    <main class="mx-auto space-y-4 pb-8">
      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div class="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl"></div>
          <div class="relative flex items-start gap-3.5">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <LifeBuoy class="h-5 w-5" />
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h1 class="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Helpdesk tickets</h1>
                <span class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                  Live
                </span>
              </div>
              <p class="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Report an issue, follow every update, and keep IT, HR, payroll, facilities, and compliance requests in one accountable workspace.
              </p>
            </div>
          </div>

          <div class="relative flex flex-wrap items-center gap-2">
            <button class="secondary-btn" type="button" @click="knowledgeOpen = true">
              <BookOpen class="h-3.5 w-3.5" />
              Help centre
            </button>
            <button v-if="store.meta.canManage" class="secondary-btn" type="button" @click="exportTickets">
              <Download class="h-3.5 w-3.5" />
              Export
            </button>
            <button class="primary-btn" type="button" @click="openCreateModal">
              <Plus class="h-4 w-4" />
              New ticket
            </button>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="ticket-usage-title"
        class="overflow-hidden rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-indigo-50 shadow-sm dark:border-blue-900/60 dark:from-blue-950/35 dark:via-slate-900 dark:to-indigo-950/30"
      >
        <div class="flex flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-start xl:justify-between">
          <div class="flex min-w-0 items-start gap-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/20">
              <Info class="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h2 id="ticket-usage-title" class="text-sm font-bold text-slate-900 dark:text-white">How to use Helpdesk tickets</h2>
                <span class="rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-blue-700 dark:bg-blue-900/60 dark:text-blue-200">Quick guide</span>
              </div>
              <p v-show="usageGuideOpen" class="mt-1 max-w-3xl text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                Create one ticket for each issue or request. It will be routed to the correct service team, and you will receive portal and email updates as work progresses.
              </p>
            </div>
          </div>
          <div class="flex shrink-0 flex-wrap gap-2 self-start">
            <button v-show="usageGuideOpen" class="secondary-btn" type="button" @click="knowledgeOpen = true">
              <BookOpen class="h-3.5 w-3.5" />
              View usage guide
            </button>
            <button
              class="secondary-btn"
              type="button"
              :aria-expanded="usageGuideOpen"
              aria-controls="ticket-usage-details"
              @click="toggleUsageGuide"
            >
              <component :is="usageGuideOpen ? ChevronUp : ChevronDown" class="h-3.5 w-3.5" />
              {{ usageGuideOpen ? 'Hide information' : 'Show information' }}
            </button>
          </div>
        </div>

        <div v-show="usageGuideOpen" id="ticket-usage-details" class="grid border-t border-blue-100 bg-white/45 dark:border-blue-900/50 dark:bg-slate-950/10 sm:grid-cols-2 xl:grid-cols-4">
          <div class="flex gap-2.5 border-b border-blue-100 p-3.5 dark:border-blue-900/40 sm:border-r xl:border-b-0">
            <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-900/60 dark:text-blue-200">1</span>
            <div><p class="text-[11px] font-bold text-slate-800 dark:text-slate-100">Choose the right service</p><p class="mt-0.5 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">Select IT, HR, payroll, facilities, security, or general support so it reaches the right team and receives the correct reference code.</p></div>
          </div>
          <div class="flex gap-2.5 border-b border-blue-100 p-3.5 dark:border-blue-900/40 xl:border-b-0 xl:border-r">
            <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-900/60 dark:text-blue-200">2</span>
            <div><p class="text-[11px] font-bold text-slate-800 dark:text-slate-100">Explain the impact</p><p class="mt-0.5 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">Add useful details, screenshots, location, and affected people. Never include passwords, OTPs, or PINs.</p></div>
          </div>
          <div class="flex gap-2.5 border-b border-blue-100 p-3.5 dark:border-blue-900/40 sm:border-b-0 sm:border-r">
            <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-900/60 dark:text-blue-200">3</span>
            <div><p class="text-[11px] font-bold text-slate-800 dark:text-slate-100">Assign, track and reply</p><p class="mt-0.5 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">Assign yourself or colleagues, follow status changes, and keep every update on the same ticket instead of creating duplicates.</p></div>
          </div>
          <div class="flex gap-2.5 p-3.5">
            <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-900/60 dark:text-blue-200">4</span>
            <div><p class="text-[11px] font-bold text-slate-800 dark:text-slate-100">Understand SLA targets</p><p class="mt-0.5 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">First-response and resolution times are service goals. Priority and business impact determine how quickly the ticket is handled.</p></div>
          </div>
        </div>
      </section>

      <section class="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <button
          v-for="metric in metrics"
          :key="metric.key"
          type="button"
          class="group rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
          @click="metric.action"
        >
          <div class="flex items-center justify-between">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg" :class="metric.iconClass">
              <component :is="metric.icon" class="h-4 w-4" />
            </span>
            <ArrowUpRight class="h-3.5 w-3.5 text-slate-300 transition group-hover:text-blue-500" />
          </div>
          <div class="mt-3 text-xl font-bold text-slate-900 dark:text-white">{{ metric.value }}</div>
          <div class="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">{{ metric.label }}</div>
          <div v-if="metric.hint" class="mt-1 text-[10px] text-slate-400">{{ metric.hint }}</div>
        </button>
      </section>

      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="grid min-h-[580px] lg:grid-cols-[210px_minmax(0,1fr)]">
          <aside class="border-b border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/30 lg:border-b-0 lg:border-r">
            <div class="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Queues</div>
            <nav class="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1" aria-label="Ticket queues">
              <button
                v-for="queue in queueItems"
                :key="queue.key"
                type="button"
                class="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition"
                :class="activeQueue === queue.key
                  ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-blue-300 dark:ring-slate-700'
                  : 'text-slate-600 hover:bg-white/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'"
                @click="selectQueue(queue.key)"
              >
                <span class="flex min-w-0 items-center gap-2">
                  <component :is="queue.icon" class="h-3.5 w-3.5 shrink-0" />
                  <span class="truncate">{{ queue.label }}</span>
                </span>
                <span class="rounded-full bg-slate-200/70 px-1.5 py-0.5 text-[9px] text-slate-500 dark:bg-slate-700 dark:text-slate-300">{{ queue.count }}</span>
              </button>
            </nav>

            <div class="mt-5 hidden rounded-lg border border-blue-100 bg-blue-50 p-3 dark:border-blue-900/50 dark:bg-blue-950/30 lg:block">
              <div class="flex items-center gap-2 text-xs font-bold text-blue-900 dark:text-blue-200">
                <Clock3 class="h-3.5 w-3.5" />
                Response target
              </div>
              <p class="mt-1.5 text-[10px] leading-relaxed text-blue-700/80 dark:text-blue-300/70">
                Critical incidents target a first response in 15–60 minutes. Targets adjust automatically by service and impact.
              </p>
            </div>
          </aside>

          <div class="min-w-0">
            <div class="border-b border-slate-200 p-3 dark:border-slate-800">
              <div class="flex flex-col gap-2 xl:flex-row xl:items-center">
                <div class="relative min-w-[220px] flex-1">
               
                  <input
                    v-model="filters.search"
                    type="search"
                    class="form-control pl-9"
                    placeholder="Search ticket number, subject or requester..."
                    aria-label="Search tickets"
                    @input="scheduleSearch"
                  />
                </div>
                <div class="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:flex">
                  <select v-model="filters.status" class="form-control min-w-0 xl:w-40" aria-label="Filter by status" @change="refreshFromFirstPage">
                    <option value="">All statuses</option>
                    <option v-for="status in store.meta.statuses" :key="status" :value="status">{{ humanize(status) }}</option>
                  </select>
                  <select v-model="filters.priority" class="form-control min-w-0 xl:w-32" aria-label="Filter by priority" @change="refreshFromFirstPage">
                    <option value="">All priorities</option>
                    <option v-for="priority in store.meta.priorities" :key="priority" :value="priority">{{ humanize(priority) }}</option>
                  </select>
                  <select v-model="filters.categoryId" class="form-control min-w-0 xl:w-44" aria-label="Filter by category" @change="refreshFromFirstPage">
                    <option value="">All services</option>
                    <option v-for="category in store.meta.categories" :key="category.id" :value="category.id">{{ category.name }}</option>
                  </select>
                  <button class="secondary-btn justify-center" type="button" title="Refresh tickets" @click="loadWorkspace">
                    <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': store.loading }" />
                    <span class="sm:hidden">Refresh</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="hidden grid-cols-[minmax(250px,2fr)_minmax(150px,1fr)_110px_95px_minmax(125px,1fr)_115px] gap-3 border-b border-slate-200 bg-slate-50/60 px-4 py-2 text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-950/20 md:grid">
              <span>Request</span><span>Requester</span><span>Status</span><span>Priority</span><span>Owner</span><span>SLA</span>
            </div>

            <div v-if="store.loading" class="space-y-1 p-2">
              <div v-for="item in 8" :key="item" class="h-[66px] animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/70"></div>
            </div>

            <div v-else-if="!store.hasTickets" class="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
              <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                <Inbox class="h-6 w-6" />
              </div>
              <h3 class="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">No tickets in this queue</h3>
              <p class="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">Adjust the filters or create a new request. Every update will remain visible here.</p>
              <button class="primary-btn mt-4" type="button" @click="openCreateModal"><Plus class="h-4 w-4" />New ticket</button>
            </div>

            <div v-else class="divide-y divide-slate-100 dark:divide-slate-800/80">
              <button
                v-for="ticket in store.tickets"
                :key="ticket.id"
                type="button"
                class="grid w-full gap-2 px-4 py-3 text-left transition hover:bg-blue-50/45 focus:bg-blue-50/60 focus:outline-none dark:hover:bg-blue-950/15 md:grid-cols-[minmax(250px,2fr)_minmax(150px,1fr)_110px_95px_minmax(125px,1fr)_115px] md:items-center md:gap-3"
                @click="openTicket(ticket.id)"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] font-bold text-blue-600 dark:text-blue-400">{{ ticket.ticketNumber }}</span>
                    <span v-if="isOverdue(ticket)" class="rounded bg-red-50 px-1.5 py-0.5 text-[8px] font-bold uppercase text-red-600 dark:bg-red-950/50 dark:text-red-300">Overdue</span>
                    <span v-if="ticket.isEscalated" class="rounded bg-orange-50 px-1.5 py-0.5 text-[8px] font-bold uppercase text-orange-600">Escalated</span>
                  </div>
                  <p class="mt-0.5 truncate text-xs font-bold text-slate-800 dark:text-slate-100">{{ ticket.subject }}</p>
                  <div class="mt-1 flex items-center gap-2 text-[10px] text-slate-400 md:hidden">
                    <span>{{ ticket.category?.name || ticket.customCategory || 'General' }}</span>
                    <span>·</span><span>{{ timeAgo(ticket.lastActivityAt) }}</span>
                  </div>
                </div>
                <div class="hidden min-w-0 items-center gap-2 md:flex">
                  <UserAvatar :user="ticket.requester" size="sm" />
                  <div class="min-w-0">
                    <p class="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">{{ fullName(ticket.requester) }}</p>
                    <p class="truncate text-[9px] text-slate-400">{{ ticket.requester.department || ticket.requester.employeeId || 'Employee' }}</p>
                  </div>
                </div>
                <div class="flex items-center justify-between md:block">
                  <span class="md:hidden text-[10px] text-slate-400">Status</span>
                  <span class="status-badge" :class="statusClass(ticket.status)">{{ humanize(ticket.status) }}</span>
                </div>
                <div class="flex items-center justify-between md:block">
                  <span class="md:hidden text-[10px] text-slate-400">Priority</span>
                  <span class="priority-badge" :class="priorityClass(ticket.priority)"><span class="h-1.5 w-1.5 rounded-full bg-current"></span>{{ humanize(ticket.priority) }}</span>
                </div>
                <div class="hidden min-w-0 items-center gap-2 md:flex">
                  <div v-if="ticket.assignees.length" class="flex shrink-0 -space-x-2">
                    <UserAvatar v-for="assignment in ticket.assignees.slice(0, 3)" :key="assignment.userId" :user="assignment.user" size="xs" />
                    <span v-if="ticket.assignees.length > 3" class="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[8px] font-bold text-slate-600 ring-2 ring-white dark:bg-slate-700 dark:text-slate-200 dark:ring-slate-900">+{{ ticket.assignees.length - 3 }}</span>
                  </div>
                  <span class="truncate text-[10px] font-medium" :class="ticket.assignees.length ? 'text-slate-600 dark:text-slate-300' : 'text-amber-600'">
                    {{ assigneeLabel(ticket) }}
                  </span>
                </div>
                <div class="hidden md:block">
                  <div class="text-[10px] font-semibold" :class="isOverdue(ticket) ? 'text-red-600' : 'text-slate-600 dark:text-slate-300'">{{ slaLabel(ticket) }}</div>
                  <div class="mt-1 h-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                    <div class="h-full rounded-full" :class="slaBarClass(ticket)" :style="{ width: `${slaPercent(ticket)}%` }"></div>
                  </div>
                </div>
              </button>
            </div>

            <div v-if="store.pagination.total > 0" class="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-950/20 sm:flex-row sm:items-center sm:justify-between">
              <div class="text-slate-500">Showing {{ pageStart }}–{{ pageEnd }} of {{ store.pagination.total }} tickets</div>
              <div class="flex items-center gap-2">
                <select v-model.number="filters.limit" class="form-control w-20" aria-label="Rows per page" @change="refreshFromFirstPage">
                  <option v-for="size in [10, 20, 50, 100]" :key="size" :value="size">{{ size }}</option>
                </select>
                <button class="secondary-btn" type="button" :disabled="!store.pagination.hasPrev" @click="goToPage(filters.page - 1)"><ChevronLeft class="h-3.5 w-3.5" /></button>
                <span class="min-w-20 text-center text-[11px] text-slate-500">{{ filters.page }} / {{ Math.max(1, store.pagination.totalPages) }}</span>
                <button class="secondary-btn" type="button" :disabled="!store.pagination.hasNext" @click="goToPage(filters.page + 1)"><ChevronRight class="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="createOpen" class="modal-shell" @mousedown.self="closeCreateModal">
          <form class="modal-card max-w-3xl" @submit.prevent="submitTicket">
            <header class="modal-header">
              <div>
                <div class="flex items-center gap-2">
                  <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"><Plus class="h-4 w-4" /></span>
                  <h2 class="text-base font-bold text-slate-900 dark:text-white">Create support ticket</h2>
                </div>
                <p class="mt-1 pl-10 text-[11px] text-slate-500">Give the helpdesk enough context to route and resolve your request quickly.</p>
              </div>
              <button class="icon-btn" type="button" aria-label="Close" @click="closeCreateModal"><X class="h-4 w-4" /></button>
            </header>

            <div class="grid max-h-[72vh] gap-4 overflow-y-auto p-5 md:grid-cols-2">
              <FormInfoNote guide="ticket" class="md:col-span-2" />
              <label class="space-y-1.5 md:col-span-2">
                <span class="field-label">Subject *</span>
                <input v-model.trim="createForm.subject" class="form-control" required minlength="5" maxlength="180" placeholder="Short summary of the issue or request" />
                <span class="block text-[10px] text-slate-400">A reference is generated automatically in the format TKT-YYYYMM-SERVICE-00001.</span>
              </label>

              <label class="space-y-1.5">
                <span class="field-label">Service *</span>
                <select v-model="createForm.categoryId" class="form-control" required>
                  <option disabled value="">Select a service</option>
                  <option v-for="category in store.meta.categories" :key="category.id" :value="category.id">{{ category.name }}</option>
                </select>
                <span v-if="selectedCategory" class="block text-[10px] text-slate-400">Routes to {{ selectedCategory.routingDepartment || 'the central helpdesk' }}</span>
              </label>

              <label v-if="store.meta.companies.length > 1" class="space-y-1.5">
                <span class="field-label">Company *</span>
                <select v-model="createForm.companyId" class="form-control" required>
                  <option v-for="company in store.meta.companies" :key="company.id" :value="company.id">{{ company.name }}</option>
                </select>
              </label>

              <label class="space-y-1.5">
                <span class="field-label">Priority *</span>
                <select v-model="createForm.priority" class="form-control">
                  <option value="LOW">Low — minor inconvenience</option>
                  <option value="MEDIUM">Medium — work is affected</option>
                  <option value="HIGH">High — work is blocked</option>
                  <option value="CRITICAL">Critical — major outage or risk</option>
                </select>
              </label>

              <label class="space-y-1.5">
                <span class="field-label">Impact *</span>
                <select v-model="createForm.impact" class="form-control">
                  <option value="SINGLE_USER">Only me</option>
                  <option value="MULTIPLE_USERS">Multiple people</option>
                  <option value="DEPARTMENT">A department</option>
                  <option value="COMPANY">Entire company</option>
                </select>
              </label>

              <div v-if="store.meta.canAssign" class="space-y-2 md:col-span-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div><span class="field-label">Assign people (optional)</span><p class="mt-0.5 text-[10px] text-slate-400">Select one or more employees who should own and track this ticket.</p></div>
                  <button class="secondary-btn" type="button" @click="assignCreateToMe"><UserCheck class="h-3.5 w-3.5" />Assign to me</button>
                </div>
                <div class="rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 dark:border-slate-700 dark:bg-slate-800/40">
                  <div v-if="createForm.assigneeIds.length" class="mb-2 flex flex-wrap gap-1.5">
                    <span v-for="userId in createForm.assigneeIds" :key="userId" class="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2 py-1 text-[10px] font-semibold text-blue-700 dark:bg-blue-900/60 dark:text-blue-200">
                      {{ fullName(assignableUser(userId)) }}
                      <button type="button" :aria-label="`Remove ${fullName(assignableUser(userId))}`" @click="removeCreateAssignee(userId)"><X class="h-3 w-3" /></button>
                    </span>
                  </div>
                  <div class="relative">
                    <Search class="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input v-model="createAssigneeSearch" class="form-control pl-9" placeholder="Search employee, department or ID..." />
                  </div>
                  <div class="mt-2 grid max-h-36 gap-1 overflow-y-auto sm:grid-cols-2">
                    <label v-for="employee in filteredCreateAssignees" :key="employee.id" class="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 transition hover:bg-white dark:hover:bg-slate-800">
                      <input v-model="createForm.assigneeIds" type="checkbox" :value="employee.id" class="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                      <UserAvatar :user="employee" size="xs" />
                      <span class="min-w-0"><span class="block truncate text-[10px] font-semibold text-slate-700 dark:text-slate-200">{{ fullName(employee) }}<span v-if="employee.id === currentUserId" class="text-blue-500"> (You)</span></span><span class="block truncate text-[9px] text-slate-400">{{ employee.department || employee.position || employee.employeeId || 'Employee' }}</span></span>
                    </label>
                    <p v-if="!filteredCreateAssignees.length" class="p-2 text-[10px] text-slate-400 sm:col-span-2">No matching employees.</p>
                  </div>
                </div>
              </div>

              <label class="space-y-1.5 md:col-span-2">
                <span class="field-label">Description *</span>
                <textarea v-model.trim="createForm.description" class="form-control min-h-32 resize-y" required minlength="10" maxlength="20000" placeholder="What happened? What did you expect? Include error messages, dates, affected people, and steps already tried."></textarea>
                <span class="block text-right text-[10px] text-slate-400">{{ createForm.description.length.toLocaleString() }} / 20,000</span>
              </label>

              <div class="md:col-span-2">
                <div class="flex items-center justify-between">
                  <span class="field-label">Attachments</span>
                  <span class="text-[10px] text-slate-400">Up to 5 files, 10 MB each</span>
                </div>
                <label class="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition hover:border-blue-400 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-blue-700">
                  <Paperclip class="h-5 w-5 text-slate-400" />
                  <span class="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">Choose screenshots or documents</span>
                  <span class="mt-0.5 text-[10px] text-slate-400">PNG, JPG, PDF, DOCX, XLSX, TXT or ZIP</span>
                  <input class="sr-only" type="file" multiple accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.doc,.docx,.xls,.xlsx,.zip" @change="selectCreateFiles" />
                </label>
                <div v-if="createForm.attachments.length" class="mt-2 flex flex-wrap gap-2">
                  <span v-for="(file, index) in createForm.attachments" :key="`${file.name}-${index}`" class="inline-flex max-w-full items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <FileText class="h-3 w-3 shrink-0" /><span class="max-w-48 truncate">{{ file.name }}</span><button type="button" aria-label="Remove attachment" @click="createForm.attachments.splice(index, 1)"><X class="h-3 w-3" /></button>
                  </span>
                </div>
              </div>

              <div class="rounded-lg border border-blue-100 bg-blue-50 p-3 dark:border-blue-900/40 dark:bg-blue-950/30 md:col-span-2">
                <div class="flex items-start gap-2.5">
                  <TimerReset class="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-300" />
                  <div>
                    <p class="text-xs font-bold text-blue-900 dark:text-blue-200">SLA service targets</p>
                    <p class="mt-1 text-[10px] leading-relaxed text-blue-700/80 dark:text-blue-300/70">First response target {{ estimatedResponse }} · Resolution target {{ estimatedResolution }}. These are service deadlines, not guaranteed completion times; overdue requests are escalated automatically.</p>
                  </div>
                </div>
              </div>
            </div>

            <footer class="modal-footer">
              <button class="secondary-btn" type="button" @click="closeCreateModal">Cancel</button>
              <button class="primary-btn" type="submit" :disabled="store.saving">
                <LoaderCircle v-if="store.saving" class="h-4 w-4 animate-spin" />
                <Send v-else class="h-4 w-4" />
                {{ store.saving ? 'Submitting...' : 'Submit ticket' }}
              </button>
            </footer>
          </form>
        </div>
      </Transition>

      <Transition name="fade">
        <div v-if="detailOpen" class="modal-shell items-stretch justify-end p-0 sm:p-3" @mousedown.self="closeTicket">
          <section class="flex h-full w-full max-w-6xl flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-900 sm:h-[calc(100vh-1.5rem)] sm:rounded-xl sm:border sm:border-slate-200 dark:sm:border-slate-700">
            <div v-if="store.detailLoading && !selectedTicket" class="flex h-full items-center justify-center"><LoaderCircle class="h-7 w-7 animate-spin text-blue-600" /></div>
            <template v-else-if="selectedTicket">
              <header class="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-[10px] font-bold tracking-wide text-blue-600 dark:text-blue-400">{{ selectedTicket.ticketNumber }}</span>
                    <span class="status-badge" :class="statusClass(selectedTicket.status)">{{ humanize(selectedTicket.status) }}</span>
                    <span class="priority-badge" :class="priorityClass(selectedTicket.priority)"><span class="h-1.5 w-1.5 rounded-full bg-current"></span>{{ selectedTicket.priority }}</span>
                    <span v-if="isOverdue(selectedTicket)" class="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-bold text-red-700 dark:bg-red-950/50 dark:text-red-300"><AlertTriangle class="h-3 w-3" /> SLA overdue</span>
                  </div>
                  <h2 class="mt-1 truncate text-base font-bold text-slate-900 dark:text-white sm:text-lg">{{ selectedTicket.subject }}</h2>
                  <p class="mt-0.5 text-[10px] text-slate-400">Opened {{ formatDateTime(selectedTicket.createdAt) }} · Last activity {{ timeAgo(selectedTicket.lastActivityAt) }}</p>
                </div>
                <div class="flex shrink-0 items-center gap-1">
                  <button class="icon-btn" type="button" :title="isWatching ? 'Stop watching' : 'Watch ticket'" @click="toggleWatch">
                    <Bell :class="isWatching ? 'fill-blue-100 text-blue-600' : ''" class="h-4 w-4" />
                  </button>
                  <button class="icon-btn" type="button" aria-label="Close ticket details" @click="closeTicket"><X class="h-4 w-4" /></button>
                </div>
              </header>

              <div class="grid min-h-0 flex-1 overflow-y-auto xl:grid-cols-[minmax(0,1fr)_300px] xl:overflow-hidden">
                <div class="min-w-0 overflow-y-auto p-4 sm:p-5">
                  <section class="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                    <div class="flex items-center justify-between">
                      <h3 class="text-xs font-bold text-slate-800 dark:text-slate-100">Request details</h3>
                      <span class="text-[10px] text-slate-400">{{ selectedTicket.category?.name || selectedTicket.customCategory || 'General request' }}</span>
                    </div>
                    <p class="mt-3 whitespace-pre-wrap text-xs leading-6 text-slate-600 dark:text-slate-300">{{ selectedTicket.description }}</p>
                    <div v-if="selectedTicket.attachments?.length" class="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <a v-for="attachment in selectedTicket.attachments" :key="attachment.id" :href="fileUrl(attachment.fileUrl)" target="_blank" rel="noopener" class="attachment-chip">
                        <Paperclip class="h-3 w-3" /><span class="max-w-44 truncate">{{ attachment.fileName }}</span><span class="text-slate-400">{{ fileSize(attachment.fileSize) }}</span>
                      </a>
                    </div>
                  </section>

                  <section v-if="selectedTicket.resolutionSummary" class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <div class="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200"><CircleCheck class="h-4 w-4" />Resolution</div>
                    <p class="mt-2 whitespace-pre-wrap text-xs leading-5 text-emerald-800/80 dark:text-emerald-300/80">{{ selectedTicket.resolutionSummary }}</p>
                    <p v-if="selectedTicket.rootCause" class="mt-2 text-[10px] text-emerald-700/70"><strong>Root cause:</strong> {{ selectedTicket.rootCause }}</p>
                  </section>

                  <div class="mt-5 flex items-center justify-between">
                    <h3 class="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100"><MessagesSquare class="h-4 w-4 text-blue-500" />Conversation <span class="text-[10px] font-medium text-slate-400">{{ selectedTicket.comments?.length || 0 }}</span></h3>
                    <span class="text-[9px] text-slate-400">Replies are emailed to participants</span>
                  </div>

                  <div class="mt-3 space-y-3">
                    <div v-if="!selectedTicket.comments?.length" class="rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center text-[11px] text-slate-400 dark:border-slate-700">No replies yet. Add the first update below.</div>
                    <article v-for="comment in selectedTicket.comments" :key="comment.id" class="rounded-lg border p-3.5" :class="comment.isInternal ? 'border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/20' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'">
                      <div class="flex items-start gap-2.5">
                        <UserAvatar :user="comment.author" size="sm" />
                        <div class="min-w-0 flex-1">
                          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span class="text-[11px] font-bold text-slate-800 dark:text-slate-100">{{ fullName(comment.author) }}</span>
                            <span class="text-[9px] text-slate-400">{{ comment.author.position || humanize(comment.author.role || 'EMPLOYEE') }}</span>
                            <span v-if="comment.isInternal" class="rounded bg-amber-100 px-1.5 py-0.5 text-[8px] font-bold uppercase text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">Internal note</span>
                            <span class="ml-auto text-[9px] text-slate-400">{{ formatDateTime(comment.createdAt) }}</span>
                          </div>
                          <p class="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600 dark:text-slate-300">{{ comment.body }}</p>
                          <div v-if="comment.attachments.length" class="mt-2 flex flex-wrap gap-1.5">
                            <a v-for="attachment in comment.attachments" :key="attachment.id" :href="fileUrl(attachment.fileUrl)" target="_blank" rel="noopener" class="attachment-chip"><Paperclip class="h-3 w-3" />{{ attachment.fileName }}</a>
                          </div>
                        </div>
                      </div>
                    </article>
                  </div>

                  <form v-if="selectedTicket.status !== 'CANCELLED'" class="mt-4 rounded-lg border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-950/30" @submit.prevent="submitComment">
                    <div class="mb-2 flex items-center justify-between gap-3">
                      <span class="text-[11px] font-bold text-slate-700 dark:text-slate-200">Add reply</span>
                      <label v-if="selectedTicket.permissions?.canManage" class="inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                        <input v-model="commentForm.isInternal" type="checkbox" class="rounded border-slate-300 text-amber-600 focus:ring-amber-500" />Internal note
                      </label>
                    </div>
                    <textarea v-model="commentForm.body" class="form-control min-h-20 resize-y" :placeholder="commentForm.isInternal ? 'Add a private note for helpdesk staff...' : 'Write an update or reply...'" maxlength="10000"></textarea>
                    <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <div class="flex min-w-0 flex-wrap items-center gap-2">
                        <label class="secondary-btn cursor-pointer"><Paperclip class="h-3.5 w-3.5" />Attach<input class="sr-only" type="file" multiple @change="selectCommentFiles" /></label>
                        <span v-for="(file, index) in commentForm.attachments" :key="`${file.name}-${index}`" class="inline-flex max-w-40 items-center gap-1 rounded bg-white px-1.5 py-1 text-[9px] text-slate-500 dark:bg-slate-800"><span class="truncate">{{ file.name }}</span><button type="button" @click="commentForm.attachments.splice(index, 1)"><X class="h-3 w-3" /></button></span>
                      </div>
                      <button class="primary-btn" type="submit" :disabled="store.saving || (!commentForm.body.trim() && !commentForm.attachments.length)"><Send class="h-3.5 w-3.5" />{{ commentForm.isInternal ? 'Add note' : 'Send reply' }}</button>
                    </div>
                  </form>

                  <section v-if="canShowRating" class="mt-4 rounded-lg border border-violet-200 bg-violet-50/60 p-4 dark:border-violet-900/50 dark:bg-violet-950/20">
                    <h3 class="text-xs font-bold text-violet-900 dark:text-violet-200">How was the support?</h3>
                    <p class="mt-1 text-[10px] text-violet-700/70 dark:text-violet-300/70">Your feedback helps the helpdesk improve its service.</p>
                    <div class="mt-3 flex items-center gap-1">
                      <button v-for="star in 5" :key="star" type="button" class="p-0.5" :aria-label="`Rate ${star} stars`" @click="ratingForm.rating = star"><Star class="h-5 w-5" :class="star <= ratingForm.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'" /></button>
                    </div>
                    <textarea v-model="ratingForm.comment" class="form-control mt-2 min-h-16" placeholder="Optional feedback"></textarea>
                    <button class="primary-btn mt-2" type="button" :disabled="!ratingForm.rating || store.saving" @click="submitRating">Submit feedback</button>
                  </section>
                </div>

                <aside class="border-t border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/30 xl:overflow-y-auto xl:border-l xl:border-t-0">
                  <div class="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <div class="flex items-center justify-between gap-2">
                      <div><div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Assignment team</div><p class="mt-0.5 text-[9px] text-slate-400">Everyone assigned can track and work on this ticket.</p></div>
                      <span class="rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">{{ selectedTicket.assignees.length }}</span>
                    </div>

                    <div v-if="selectedTicket.assignees.length" class="mt-3 space-y-2">
                      <div v-for="assignment in selectedTicket.assignees" :key="assignment.userId" class="flex items-center gap-2">
                        <UserAvatar :user="assignment.user" size="xs" />
                        <div class="min-w-0 flex-1"><p class="truncate text-[10px] font-semibold text-slate-700 dark:text-slate-200">{{ fullName(assignment.user) }}<span v-if="assignment.userId === currentUserId" class="text-blue-500"> (You)</span></p><p class="truncate text-[9px] text-slate-400">{{ assignment.user.department || assignment.user.position || 'Employee' }}</p></div>
                        <span class="text-[8px] text-slate-400">{{ timeAgo(assignment.assignedAt) }}</span>
                      </div>
                    </div>
                    <p v-else class="mt-3 rounded-md bg-amber-50 px-2.5 py-2 text-[10px] text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">No one is assigned. The ticket remains in the triage queue.</p>

                    <template v-if="selectedTicket.permissions?.canAssign">
                      <div class="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <button class="secondary-btn flex-1 justify-center" type="button" @click="assignControlToMe"><UserCheck class="h-3.5 w-3.5" />Assign myself</button>
                        <button v-if="controlForm.assigneeIds.length" class="secondary-btn" type="button" @click="controlForm.assigneeIds = []">Clear</button>
                      </div>
                      <div class="relative mt-2">
                        <input v-model="controlAssigneeSearch" class="form-control pl-9" placeholder="Search employees..." />
                      </div>
                      <div class="mt-2 max-h-44 space-y-0.5 overflow-y-auto rounded-md border border-slate-100 p-1 dark:border-slate-800">
                        <label v-for="employee in filteredControlAssignees" :key="employee.id" class="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800">
                          <input v-model="controlForm.assigneeIds" type="checkbox" :value="employee.id" class="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                          <UserAvatar :user="employee" size="xs" />
                          <span class="min-w-0"><span class="block truncate text-[10px] font-semibold text-slate-700 dark:text-slate-200">{{ fullName(employee) }}<span v-if="employee.id === currentUserId" class="text-blue-500"> (You)</span></span><span class="block truncate text-[9px] text-slate-400">{{ employee.department || employee.employeeId || 'Employee' }}</span></span>
                        </label>
                        <p v-if="!filteredControlAssignees.length" class="p-2 text-center text-[10px] text-slate-400">No matching employees.</p>
                      </div>
                      <button class="primary-btn mt-2 w-full justify-center" type="button" :disabled="store.saving || !assignmentChanged" @click="applyAssignees">
                        <LoaderCircle v-if="store.saving" class="h-3.5 w-3.5 animate-spin" /><UserCheck v-else class="h-3.5 w-3.5" />Save assignment team
                      </button>
                    </template>
                  </div>

                  <div v-if="selectedTicket.permissions?.canManage" class="mt-4 space-y-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Helpdesk controls</div>
                    <label class="space-y-1">
                      <span class="field-label">Priority</span>
                      <select v-model="controlForm.priority" class="form-control" :disabled="store.saving" @change="applyPriority">
                        <option v-for="priority in store.meta.priorities" :key="priority" :value="priority">{{ humanize(priority) }}</option>
                      </select>
                    </label>
                    <label class="space-y-1 ">
                      <span class="field-label">Next status</span>
                      <select v-model="controlForm.status" class="form-control">
                        <option v-for="status in availableStatuses" :key="status" :value="status">{{ humanize(status) }}</option>
                      </select>
                    </label>
                    <template v-if="controlForm.status === 'RESOLVED'">
                      <textarea v-model.trim="controlForm.resolutionSummary" class="form-control min-h-20" placeholder="Resolution summary (required)"></textarea>
                      <textarea v-model.trim="controlForm.rootCause" class="form-control min-h-16" placeholder="Root cause (optional)"></textarea>
                    </template>
                    <button class="primary-btn w-full justify-center mt-2" type="button" :disabled="store.saving || controlForm.status === selectedTicket.status || (controlForm.status === 'RESOLVED' && !controlForm.resolutionSummary)" @click="applyStatus"><LoaderCircle v-if="store.saving" class="h-3.5 w-3.5 animate-spin" /><GitPullRequestArrow v-else class="h-3.5 w-3.5" />Apply status</button>
                  </div>

                  <div v-else-if="requesterActions.length" class="mt-4 space-y-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Actions</div>
                    <button v-for="action in requesterActions" :key="action.status" class="secondary-btn w-full justify-center" type="button" @click="requesterStatus(action.status)">{{ action.label }}</button>
                  </div>

                  <dl class="mt-4 space-y-3 rounded-lg border border-slate-200 bg-white p-3 text-[11px] dark:border-slate-800 dark:bg-slate-900">
                    <div class="flex items-center justify-between gap-3"><dt class="text-slate-400">Service</dt><dd class="text-right font-semibold text-slate-700 dark:text-slate-200">{{ selectedTicket.category?.name || 'General' }}</dd></div>
                    <div class="flex items-center justify-between gap-3"><dt class="text-slate-400">Impact</dt><dd class="text-right font-semibold text-slate-700 dark:text-slate-200">{{ humanize(selectedTicket.impact) }}</dd></div>
                    <div class="flex items-center justify-between gap-3"><dt class="text-slate-400">Company</dt><dd class="text-right font-semibold text-slate-700 dark:text-slate-200">{{ selectedTicket.company?.name || 'Default' }}</dd></div>
                    <div class="flex items-center justify-between gap-3"><dt class="text-slate-400">Channel</dt><dd class="text-right font-semibold text-slate-700 dark:text-slate-200">{{ humanize(selectedTicket.channel) }}</dd></div>
                  </dl>

                  <div class="mt-4 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <div class="flex items-center justify-between"><span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requester</span><a :href="`mailto:${selectedTicket.requester.officialEmail || selectedTicket.requester.email}`" class="text-blue-500" title="Email requester"><Mail class="h-3.5 w-3.5" /></a></div>
                    <div class="mt-3 flex items-center gap-2.5"><UserAvatar :user="selectedTicket.requester" size="md" /><div class="min-w-0"><p class="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{{ fullName(selectedTicket.requester) }}</p><p class="truncate text-[10px] text-slate-400">{{ selectedTicket.requester.position || selectedTicket.requester.department || selectedTicket.requester.employeeId }}</p></div></div>
                  </div>

                  <div class="mt-4 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Service level</div>
                    <div class="mt-3 space-y-2.5">
                      <div><div class="flex justify-between text-[10px]"><span class="text-slate-400">First response</span><span :class="selectedTicket.firstResponseAt ? 'text-emerald-600' : responseOverdue ? 'text-red-600' : 'text-slate-600 dark:text-slate-300'">{{ selectedTicket.firstResponseAt ? `Met ${formatDateTime(selectedTicket.firstResponseAt)}` : dueLabel(selectedTicket.responseDueAt) }}</span></div></div>
                      <div><div class="flex justify-between text-[10px]"><span class="text-slate-400">Resolution</span><span :class="isOverdue(selectedTicket) ? 'text-red-600' : 'text-slate-600 dark:text-slate-300'">{{ selectedTicket.resolvedAt ? `Resolved ${formatDateTime(selectedTicket.resolvedAt)}` : dueLabel(selectedTicket.resolutionDueAt) }}</span></div><div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="h-full rounded-full" :class="slaBarClass(selectedTicket)" :style="{ width: `${slaPercent(selectedTicket)}%` }"></div></div></div>
                    </div>
                  </div>

                  <details class="mt-4 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <summary class="cursor-pointer list-none text-[10px] font-bold uppercase tracking-wider text-slate-400">Audit trail · {{ selectedTicket.activities?.length || 0 }}</summary>
                    <div class="mt-3 space-y-3 border-l border-slate-200 pl-3 dark:border-slate-700">
                      <div v-for="activity in selectedTicket.activities?.slice(0, 15)" :key="activity.id" class="relative text-[10px] before:absolute before:-left-[15px] before:top-1 before:h-1.5 before:w-1.5 before:rounded-full before:bg-blue-400">
                        <p class="font-semibold text-slate-600 dark:text-slate-300">{{ activityLabel(activity) }}</p><p class="mt-0.5 text-slate-400">{{ activity.actor ? fullName(activity.actor) : 'System' }} · {{ timeAgo(activity.createdAt) }}</p>
                      </div>
                    </div>
                  </details>
                </aside>
              </div>
            </template>
          </section>
        </div>
      </Transition>

      <Transition name="fade">
        <div v-if="knowledgeOpen" class="modal-shell" @mousedown.self="knowledgeOpen = false">
          <section class="modal-card max-w-3xl">
            <header class="modal-header"><div><h2 class="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"><BookOpen class="h-4 w-4 text-blue-500" />Help centre</h2><p class="mt-1 text-[11px] text-slate-500">Quick answers before you raise a request.</p></div><button class="icon-btn" type="button" @click="knowledgeOpen = false"><X class="h-4 w-4" /></button></header>
            <div class="grid max-h-[70vh] gap-3 overflow-y-auto p-5 sm:grid-cols-2">
              <article v-for="article in helpArticles" :key="article.title" class="rounded-lg border border-slate-200 p-4 dark:border-slate-800"><div class="flex h-8 w-8 items-center justify-center rounded-lg" :class="article.iconClass"><component :is="article.icon" class="h-4 w-4" /></div><h3 class="mt-3 text-xs font-bold text-slate-800 dark:text-slate-100">{{ article.title }}</h3><p class="mt-1.5 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">{{ article.description }}</p></article>
              <div class="rounded-lg bg-slate-900 p-4 text-white sm:col-span-2"><div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h3 class="text-sm font-bold">Still need help?</h3><p class="mt-1 text-[10px] text-slate-300">Create a ticket and the correct service team will be notified by portal and email.</p></div><button class="primary-btn shrink-0" type="button" @click="knowledgeOpen = false; openCreateModal()"><Plus class="h-4 w-4" />Create ticket</button></div></div>
            </div>
          </section>
        </div>
      </Transition>
    </Teleport>
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { computed, defineComponent, h, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Swal from 'sweetalert2'
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  Clock3,
  Download,
  FileText,
  GitPullRequestArrow,
  Inbox,
  Info,
  KeyRound,
  Laptop,
  LifeBuoy,
  LoaderCircle,
  Mail,
  MessagesSquare,
  PackageOpen,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Star,
  TimerReset,
  UserCheck,
  Users,
  WalletCards,
  X,
} from 'lucide-vue-next'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import UserLayout from '@/components/layout/UserLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import { useTicketStore } from '@/stores/ticketStore'
import type { Ticket, TicketActivity, TicketFilters, TicketPriority, TicketStatus, TicketUser } from '@/types/ticketTypes'

const authStore = useAuthStore()
const store = useTicketStore()
const route = useRoute()
const router = useRouter()

const activeLayout = computed(() =>
  authStore.isSuperAdmin ? SuperAdminLayout : authStore.isAdmin || authStore.isHR ? AdminLayout : UserLayout,
)

const UserAvatar = defineComponent({
  props: { user: { type: Object as () => TicketUser, required: true }, size: { type: String, default: 'sm' } },
  setup(props) {
    const sizes: Record<string, string> = { xs: 'h-6 w-6 text-[8px]', sm: 'h-8 w-8 text-[9px]', md: 'h-10 w-10 text-[11px]' }
    return () =>
      props.user.profilePicture
        ? h('img', { src: fileUrl(props.user.profilePicture), alt: fullName(props.user), class: `${sizes[props.size] || sizes.sm} shrink-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700` })
        : h('span', { class: `${sizes[props.size] || sizes.sm} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 font-bold text-white ring-2 ring-white dark:ring-slate-900` }, initials(props.user))
  },
})

const filters = reactive<TicketFilters>({
  page: 1,
  limit: 20,
  scope: 'mine',
  search: '',
  status: '',
  priority: '',
  categoryId: '',
  companyId: '',
  assigneeId: '',
  overdue: false,
  sortBy: 'lastActivityAt',
  sortOrder: 'desc',
})
const activeQueue = ref('all')
const createOpen = ref(false)
const detailOpen = ref(false)
const knowledgeOpen = ref(false)
const usageGuideOpen = ref(true)
const createAssigneeSearch = ref('')
const controlAssigneeSearch = ref('')
let searchTimer: ReturnType<typeof setTimeout> | undefined

const emptyCreateForm = () => ({
  subject: '', description: '', categoryId: '', priority: 'MEDIUM' as TicketPriority,
  impact: 'SINGLE_USER' as const, contactPreference: 'PORTAL_EMAIL', companyId: '',
  assigneeIds: [] as string[], attachments: [] as File[],
})
const createForm = reactive(emptyCreateForm())
const commentForm = reactive({ body: '', isInternal: false, attachments: [] as File[] })
const controlForm = reactive({ assigneeIds: [] as string[], priority: 'MEDIUM' as TicketPriority, status: 'OPEN' as TicketStatus, resolutionSummary: '', rootCause: '' })
const ratingForm = reactive({ rating: 0, comment: '' })

const selectedTicket = computed(() => store.selectedTicket)
const currentUserId = computed(() => authStore.currentUser?.id || '')
const assignableUsers = computed(() => store.meta.assignableUsers || store.meta.agents || [])
const filteredCreateAssignees = computed(() => filterAssignableUsers(createAssigneeSearch.value))
const filteredControlAssignees = computed(() => filterAssignableUsers(controlAssigneeSearch.value))
const assignmentChanged = computed(() => {
  const current = selectedTicket.value?.assignees.map((assignment) => assignment.userId).sort().join(',') || ''
  return [...controlForm.assigneeIds].sort().join(',') !== current
})
const isWatching = computed(() => selectedTicket.value?.watchers?.some((watcher) => watcher.userId === currentUserId.value) || false)
const responseOverdue = computed(() => Boolean(selectedTicket.value?.responseDueAt && !selectedTicket.value.firstResponseAt && new Date(selectedTicket.value.responseDueAt).getTime() < Date.now()))

const queueItems = computed(() => [
  { key: 'all', label: store.meta.canManage ? 'All tickets' : 'My workspace', icon: Inbox, count: store.summary.total },
  { key: 'mine', label: 'Requested by me', icon: PackageOpen, count: store.summary.requestedByMe },
  { key: 'assigned', label: 'Assigned to me', icon: UserCheck, count: store.summary.assignedToMe },
  ...(store.meta.isLineManager ? [{ key: 'team', label: 'Team tickets', icon: Users, count: store.summary.teamTickets }] : []),
  ...(store.meta.canManage ? [{ key: 'unassigned', label: 'Unassigned', icon: AlertTriangle, count: store.summary.unassigned }] : []),
  { key: 'overdue', label: 'SLA overdue', icon: Clock3, count: store.summary.overdue },
  { key: 'resolved', label: 'Resolved', icon: CircleCheck, count: store.summary.resolvedThisMonth },
])

const metrics = computed<Array<{
  key: string
  label: string
  value: string | number
  hint: string
  icon: any
  iconClass: string
  action: () => void
}>>(() => [
  { key: 'open', label: 'Open tickets', value: store.summary.open, hint: 'Active service queue', icon: Inbox, iconClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300', action: () => selectQueue('all') },
  { key: 'mine', label: 'My requests', value: store.summary.requestedByMe, hint: 'Currently active', icon: PackageOpen, iconClass: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300', action: () => selectQueue('mine') },
  { key: 'assigned', label: 'Assigned to me', value: store.summary.assignedToMe, hint: 'Needs my attention', icon: UserCheck, iconClass: 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300', action: () => selectQueue('assigned') },
  { key: 'overdue', label: 'SLA overdue', value: store.summary.overdue, hint: 'Requires escalation', icon: AlertTriangle, iconClass: 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-300', action: () => selectQueue('overdue') },
  { key: 'response', label: 'Avg. first response', value: formatMinutes(store.summary.avgFirstResponseMinutes), hint: `${store.summary.resolvedThisMonth} resolved this month`, icon: TimerReset, iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300', action: () => undefined },
])

const helpArticles = [
  { title: 'Password and account access', description: 'Use Forgot Password first. For locked accounts, include your employee ID and the last successful login time.', icon: KeyRound, iconClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50' },
  { title: 'Laptop, software and network', description: 'Include the device name, screenshot, error text, location, and whether colleagues are affected.', icon: Laptop, iconClass: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50' },
  { title: 'Payroll and reimbursements', description: 'Mention the payroll month and issue type. Avoid sharing bank passwords, PINs, or full card information.', icon: WalletCards, iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50' },
  { title: 'Security incident', description: 'Choose Critical for suspected account compromise, phishing, lost devices, or company-wide service disruption.', icon: ShieldAlert, iconClass: 'bg-red-50 text-red-600 dark:bg-red-950/50' },
  { title: 'Office and facilities', description: 'Add the office, floor, room, affected equipment, and a safe access window for maintenance.', icon: Building2, iconClass: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50' },
  { title: 'What not to include', description: 'Never submit passwords, OTPs, private keys, PINs, or unnecessary sensitive personal information in a ticket.', icon: AlertTriangle, iconClass: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50' },
]

const selectedCategory = computed(() => store.meta.categories.find((category) => category.id === createForm.categoryId))
const estimatedResponse = computed(() => estimateSla(selectedCategory.value?.firstResponseMinutes || 240))
const estimatedResolution = computed(() => estimateSla(selectedCategory.value?.resolutionMinutes || 2880))
const pageStart = computed(() => (store.pagination.page - 1) * store.pagination.limit + 1)
const pageEnd = computed(() => Math.min(store.pagination.page * store.pagination.limit, store.pagination.total))

const availableStatuses = computed<TicketStatus[]>(() => {
  if (!selectedTicket.value) return []
  const map: Record<TicketStatus, TicketStatus[]> = {
    OPEN: ['OPEN', 'IN_PROGRESS', 'CANCELLED'],
    IN_PROGRESS: ['IN_PROGRESS', 'WAITING_ON_REQUESTER', 'ON_HOLD', 'RESOLVED', 'CANCELLED'],
    WAITING_ON_REQUESTER: ['WAITING_ON_REQUESTER', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CANCELLED'],
    ON_HOLD: ['ON_HOLD', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED'],
    RESOLVED: ['RESOLVED', 'CLOSED', 'OPEN'], CLOSED: ['CLOSED', 'OPEN'], CANCELLED: ['CANCELLED', 'OPEN'],
  }
  return map[selectedTicket.value.status]
})

const requesterActions = computed(() => {
  if (!selectedTicket.value || selectedTicket.value.permissions?.canManage) return []
  if (selectedTicket.value.requesterId !== currentUserId.value) return []
  if (selectedTicket.value.status === 'OPEN') return [{ label: 'Cancel request', status: 'CANCELLED' as TicketStatus }]
  if (selectedTicket.value.status === 'RESOLVED' || selectedTicket.value.status === 'CLOSED') return [{ label: 'Reopen ticket', status: 'OPEN' as TicketStatus }]
  return []
})

const canShowRating = computed(() => Boolean(selectedTicket.value?.permissions?.canRate && ['RESOLVED', 'CLOSED'].includes(selectedTicket.value.status) && !selectedTicket.value.satisfactionRating))

watch(selectedTicket, (ticket) => {
  if (!ticket) return
  Object.assign(controlForm, { assigneeIds: ticket.assignees.map((assignment) => assignment.userId), priority: ticket.priority, status: ticket.status, resolutionSummary: ticket.resolutionSummary || '', rootCause: ticket.rootCause || '' })
  controlAssigneeSearch.value = ''
  ratingForm.rating = ticket.satisfactionRating || 0
  ratingForm.comment = ticket.satisfactionComment || ''
})
watch(() => createForm.companyId, async (companyId) => { if (companyId) await store.fetchMeta(companyId).catch(() => undefined) })
watch(
  () => route.query.ticket,
  (ticketId) => {
    if (typeof ticketId === 'string' && ticketId !== selectedTicket.value?.id) {
      openTicket(ticketId)
    }
  },
)

function humanize(value: string) { return value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) }
function fullName(user?: TicketUser | null) { return user ? `${user.firstName} ${user.lastName}`.trim() : 'Unassigned' }
function assignableUser(userId: string) { return assignableUsers.value.find((user) => user.id === userId) }
function filterAssignableUsers(search: string) { const term = search.trim().toLowerCase(); if (!term) return assignableUsers.value; return assignableUsers.value.filter((user) => [fullName(user), user.employeeId, user.department, user.position].some((value) => String(value || '').toLowerCase().includes(term))) }
function assigneeLabel(ticket: Ticket) { const names = ticket.assignees.map((assignment) => fullName(assignment.user)); if (!names.length) return 'Unassigned'; if (names.length === 1) return names[0]; return `${names[0]} +${names.length - 1}` }
function initials(user: TicketUser) { return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U' }
function formatDateTime(value?: string | null) { return value ? new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'Not set' }
function timeAgo(value: string) { const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000); if (seconds < 60) return 'just now'; if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`; if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`; if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`; return new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium' }).format(new Date(value)) }
function formatMinutes(minutes: number) { if (!minutes) return '—'; if (minutes < 60) return `${minutes}m`; if (minutes < 1440) return `${Math.round(minutes / 6) / 10}h`; return `${Math.round(minutes / 144) / 10}d` }
function fileSize(bytes: number) { if (bytes < 1024) return `${bytes} B`; if (bytes < 1048576) return `${Math.round(bytes / 1024)} KB`; return `${Math.round(bytes / 104857.6) / 10} MB` }
function fileUrl(value: string) { if (/^https?:\/\//i.test(value)) return value; const apiUrl = String(import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/api\/v1\/?$/, ''); return `${apiUrl}${value.startsWith('/') ? '' : '/'}${value}` }
function statusClass(status: TicketStatus) { return { OPEN: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300', IN_PROGRESS: 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300', WAITING_ON_REQUESTER: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300', ON_HOLD: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300', RESOLVED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300', CLOSED: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300', CANCELLED: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300' }[status] }
function priorityClass(priority: TicketPriority) { return { LOW: 'bg-slate-50 text-slate-500 dark:bg-slate-800', MEDIUM: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50', HIGH: 'bg-orange-50 text-orange-600 dark:bg-orange-950/50', CRITICAL: 'bg-red-50 text-red-600 dark:bg-red-950/50' }[priority] }
function isClosed(ticket: Ticket) { return ['RESOLVED', 'CLOSED', 'CANCELLED'].includes(ticket.status) }
function isOverdue(ticket: Ticket) { return Boolean(!isClosed(ticket) && ticket.resolutionDueAt && new Date(ticket.resolutionDueAt).getTime() < Date.now()) }
function slaPercent(ticket: Ticket) { if (isClosed(ticket)) return 100; if (!ticket.resolutionDueAt) return 0; const total = new Date(ticket.resolutionDueAt).getTime() - new Date(ticket.createdAt).getTime(); const used = Date.now() - new Date(ticket.createdAt).getTime(); return Math.max(4, Math.min(100, Math.round((used / total) * 100))) }
function slaBarClass(ticket: Ticket) { if (isClosed(ticket)) return 'bg-emerald-500'; const percent = slaPercent(ticket); return isOverdue(ticket) ? 'bg-red-500' : percent > 80 ? 'bg-orange-500' : 'bg-blue-500' }
function slaLabel(ticket: Ticket) { if (ticket.resolvedAt) return 'SLA completed'; return dueLabel(ticket.resolutionDueAt) }
function dueLabel(value?: string | null) { if (!value) return 'No target'; const diff = new Date(value).getTime() - Date.now(); const abs = Math.abs(diff); const unit = abs < 3600000 ? `${Math.max(1, Math.round(abs / 60000))}m` : abs < 86400000 ? `${Math.round(abs / 3600000)}h` : `${Math.round(abs / 86400000)}d`; return diff < 0 ? `${unit} overdue` : `Due in ${unit}` }
function estimateSla(baseMinutes: number) { const priorityFactor = { LOW: 2, MEDIUM: 1, HIGH: 0.5, CRITICAL: 0.25 }[createForm.priority]; const impactFactor = { SINGLE_USER: 1, MULTIPLE_USERS: 0.85, DEPARTMENT: 0.7, COMPANY: 0.5 }[createForm.impact]; return formatMinutes(Math.max(15, Math.round(baseMinutes * priorityFactor * impactFactor))) }
function activityLabel(activity: TicketActivity) { const labels: Record<string, string> = { CREATED: 'Ticket created', ASSIGNED: 'Assignee changed', ASSIGNEES_UPDATED: 'Assignment team updated', UNASSIGNED: 'Returned to triage', STATUS_CHANGED: `Status changed to ${humanize(activity.newValue || '')}`, REOPENED: 'Ticket reopened', COMMENT_ADDED: 'Reply added', INTERNAL_NOTE_ADDED: 'Internal note added', FIELD_UPDATED: `${humanize(activity.field || 'Ticket')} updated`, WATCHER_ADDED: 'Watcher added', WATCHER_REMOVED: 'Watcher removed', RATED: `Rated ${activity.newValue}/5` }; return labels[activity.action] || humanize(activity.action) }

async function loadWorkspace() { try { await Promise.all([store.fetchTickets(filters), store.fetchSummary()]) } catch (error: any) { await showError(error, 'Could not load tickets') } }
function refreshFromFirstPage() { filters.page = 1; loadWorkspace() }
function scheduleSearch() { if (searchTimer) clearTimeout(searchTimer); searchTimer = setTimeout(refreshFromFirstPage, 300) }
function goToPage(page: number) { filters.page = page; store.fetchTickets(filters).catch((error) => showError(error, 'Could not change page')) }
function selectQueue(key: string) { activeQueue.value = key; filters.page = 1; filters.status = ''; filters.overdue = false; if (key === 'mine') filters.scope = 'mine'; else if (key === 'assigned') filters.scope = 'assigned'; else if (key === 'team') filters.scope = 'team'; else if (key === 'unassigned') filters.scope = 'unassigned'; else { filters.scope = 'all'; if (key === 'overdue') filters.overdue = true; if (key === 'resolved') filters.status = 'RESOLVED,CLOSED' } loadWorkspace() }
function openCreateModal() { Object.assign(createForm, emptyCreateForm()); createAssigneeSearch.value = ''; createForm.companyId = store.meta.companies.find((company) => company.isDefault)?.id || store.meta.companies[0]?.id || ''; createForm.categoryId = store.meta.categories[0]?.id || ''; createOpen.value = true }
function assignCreateToMe() { if (currentUserId.value && !createForm.assigneeIds.includes(currentUserId.value)) createForm.assigneeIds.push(currentUserId.value) }
function removeCreateAssignee(userId: string) { createForm.assigneeIds = createForm.assigneeIds.filter((id) => id !== userId) }
function assignControlToMe() { if (currentUserId.value && !controlForm.assigneeIds.includes(currentUserId.value)) controlForm.assigneeIds.push(currentUserId.value) }
function closeCreateModal() { if (!store.saving) createOpen.value = false }
function normalizeFiles(fileList: FileList | null) { const files = Array.from(fileList || []).slice(0, 5); const oversized = files.find((file) => file.size > 10 * 1024 * 1024); if (oversized) { showError(new Error(`${oversized.name} is larger than 10 MB`), 'Attachment too large'); return [] } return files }
function selectCreateFiles(event: Event) { createForm.attachments = normalizeFiles((event.target as HTMLInputElement).files) }
function selectCommentFiles(event: Event) { commentForm.attachments = normalizeFiles((event.target as HTMLInputElement).files) }
async function submitTicket() { try { const response = await store.createTicket({ ...createForm }); createOpen.value = false; await loadWorkspace(); await Swal.fire({ icon: 'success', title: response.message, text: 'The helpdesk has been notified.', timer: 1800, showConfirmButton: false }); await openTicket(response.data.id) } catch (error: any) { await showError(error, 'Could not create ticket') } }
async function openTicket(ticketId: string) { detailOpen.value = true; try { await store.fetchTicket(ticketId); await router.replace({ query: { ...route.query, ticket: ticketId } }) } catch (error: any) { detailOpen.value = false; await showError(error, 'Could not open ticket') } }
async function closeTicket() { detailOpen.value = false; store.clearSelected(); const query = { ...route.query }; delete query.ticket; await router.replace({ query }) }
async function submitComment() { if (!selectedTicket.value) return; try { await store.addComment(selectedTicket.value.id, commentForm.body, commentForm.isInternal, commentForm.attachments); Object.assign(commentForm, { body: '', isInternal: false, attachments: [] }); await Promise.all([store.fetchSummary(), store.fetchTickets(filters)]) } catch (error: any) { await showError(error, 'Could not add reply') } }
async function applyAssignees() { if (!selectedTicket.value) return; try { const response = await store.assignTicket(selectedTicket.value.id, [...controlForm.assigneeIds]); await loadWorkspace(); await Swal.fire({ icon: 'success', title: response.message, timer: 1200, showConfirmButton: false }) } catch (error: any) { controlForm.assigneeIds = selectedTicket.value.assignees.map((assignment) => assignment.userId); await showError(error, 'Could not update assignment team') } }
async function applyPriority() { if (!selectedTicket.value) return; try { await store.updateTicket(selectedTicket.value.id, { priority: controlForm.priority }); await loadWorkspace() } catch (error: any) { controlForm.priority = selectedTicket.value.priority; await showError(error, 'Could not update priority') } }
async function applyStatus() { if (!selectedTicket.value) return; try { const response = await store.changeStatus(selectedTicket.value.id, controlForm.status, controlForm.resolutionSummary, controlForm.rootCause); await loadWorkspace(); await Swal.fire({ icon: 'success', title: response.message, timer: 1200, showConfirmButton: false }) } catch (error: any) { controlForm.status = selectedTicket.value.status; await showError(error, 'Could not update status') } }
async function requesterStatus(status: TicketStatus) { if (!selectedTicket.value) return; const verb = status === 'OPEN' ? 'reopen' : 'cancel'; const result = await Swal.fire({ icon: 'question', title: `${humanize(verb)} this ticket?`, showCancelButton: true, confirmButtonText: humanize(verb) }); if (!result.isConfirmed) return; try { await store.changeStatus(selectedTicket.value.id, status); await loadWorkspace() } catch (error: any) { await showError(error, `Could not ${verb} ticket`) } }
async function toggleWatch() { if (!selectedTicket.value || !currentUserId.value) return; try { await store.setWatching(selectedTicket.value.id, currentUserId.value, !isWatching.value) } catch (error: any) { await showError(error, 'Could not update watch status') } }
async function submitRating() { if (!selectedTicket.value) return; try { const response = await store.rateTicket(selectedTicket.value.id, ratingForm.rating, ratingForm.comment); await Swal.fire({ icon: 'success', title: response.message, timer: 1400, showConfirmButton: false }) } catch (error: any) { await showError(error, 'Could not submit feedback') } }
function exportTickets() { if (!store.tickets.length) return; const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`; const rows = [['Ticket', 'Subject', 'Requester', 'Service', 'Status', 'Priority', 'Assignees', 'Created', 'SLA Due'], ...store.tickets.map((ticket) => [ticket.ticketNumber, ticket.subject, fullName(ticket.requester), ticket.category?.name || ticket.customCategory || 'General', humanize(ticket.status), humanize(ticket.priority), ticket.assignees.map((assignment) => fullName(assignment.user)).join('; ') || 'Unassigned', formatDateTime(ticket.createdAt), formatDateTime(ticket.resolutionDueAt)])]; const blob = new Blob([rows.map((row) => row.map(escape).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `tickets-${new Date().toISOString().slice(0, 10)}.csv`; link.click(); URL.revokeObjectURL(link.href) }
function showError(error: any, fallback: string) { return Swal.fire({ icon: 'error', title: fallback, text: error?.message || error?.response?.data?.message || fallback }) }
function handleKeydown(event: KeyboardEvent) { if (event.key !== 'Escape') return; if (createOpen.value) closeCreateModal(); else if (knowledgeOpen.value) knowledgeOpen.value = false; else if (detailOpen.value) closeTicket() }
function toggleUsageGuide() { usageGuideOpen.value = !usageGuideOpen.value; window.localStorage.setItem('tickets-usage-guide-open', String(usageGuideOpen.value)) }

onMounted(async () => { window.addEventListener('keydown', handleKeydown); usageGuideOpen.value = window.localStorage.getItem('tickets-usage-guide-open') !== 'false'; try { await store.fetchMeta(); filters.scope = 'all'; await loadWorkspace(); if (typeof route.query.ticket === 'string') await openTicket(route.query.ticket) } catch (error: any) { await showError(error, 'Could not initialize the ticket workspace') } })
onBeforeUnmount(() => { if (searchTimer) clearTimeout(searchTimer); window.removeEventListener('keydown', handleKeydown) })
</script>

<style scoped>
.form-control { width: 100%; border: 1px solid #e2e8f0; border-radius: .5rem; background: #fff; padding: .55rem .7rem; color: #334155; font-size: .72rem; line-height: 1.25rem; outline: none; transition: border-color 150ms, box-shadow 150ms, background 150ms; }
.form-control:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgb(59 130 246 / .1); }
:global(.dark) .form-control { border-color: #334155; background: #1e293b; color: #e2e8f0; }
.primary-btn, .secondary-btn { display: inline-flex; align-items: center; gap: .4rem; border-radius: .5rem; padding: .52rem .82rem; font-size: .68rem; font-weight: 700; transition: background 150ms, border-color 150ms, opacity 150ms; }
.primary-btn { background: #2563eb; color: #fff; box-shadow: 0 1px 2px rgb(15 23 42 / .08); }
.primary-btn:hover:not(:disabled) { background: #1d4ed8; }
.secondary-btn { border: 1px solid #e2e8f0; background: #fff; color: #475569; }
.secondary-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }
.primary-btn:disabled, .secondary-btn:disabled { cursor: not-allowed; opacity: .5; }
:global(.dark) .secondary-btn { border-color: #334155; background: #1e293b; color: #cbd5e1; }
.icon-btn { display: inline-flex; height: 2rem; width: 2rem; align-items: center; justify-content: center; border-radius: .5rem; color: #94a3b8; transition: background 150ms, color 150ms; }
.icon-btn:hover { background: #f1f5f9; color: #334155; }
:global(.dark) .icon-btn:hover { background: #1e293b; color: #e2e8f0; }
.field-label { display: block; font-size: .64rem; font-weight: 700; color: #475569; }
:global(.dark) .field-label { color: #cbd5e1; }
.status-badge, .priority-badge { display: inline-flex; width: fit-content; align-items: center; gap: .3rem; border-radius: 999px; padding: .22rem .48rem; font-size: .54rem; font-weight: 800; letter-spacing: .025em; white-space: nowrap; }
.modal-shell { position: fixed; inset: 0; z-index: 99999; display: flex; align-items: center; justify-content: center; background: rgb(15 23 42 / .55); padding: 1rem; backdrop-filter: blur(3px); }
.modal-card { display: flex; width: 100%; max-height: calc(100vh - 2rem); flex-direction: column; overflow: hidden; border: 1px solid #e2e8f0; border-radius: .75rem; background: #fff; box-shadow: 0 25px 60px rgb(15 23 42 / .25); }
:global(.dark) .modal-card { border-color: #334155; background: #0f172a; }
.modal-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; border-bottom: 1px solid #e2e8f0; padding: 1rem 1.25rem; }
.modal-footer { display: flex; justify-content: flex-end; gap: .5rem; border-top: 1px solid #e2e8f0; background: #f8fafc; padding: .75rem 1.25rem; }
:global(.dark) .modal-header, :global(.dark) .modal-footer { border-color: #1e293b; }
:global(.dark) .modal-footer { background: rgb(30 41 59 / .55); }
.attachment-chip { display: inline-flex; align-items: center; gap: .3rem; max-width: 100%; border: 1px solid #e2e8f0; border-radius: .4rem; background: #fff; padding: .32rem .5rem; color: #475569; font-size: .58rem; font-weight: 600; transition: border-color 150ms, color 150ms; }
.attachment-chip:hover { border-color: #93c5fd; color: #2563eb; }
:global(.dark) .attachment-chip { border-color: #334155; background: #1e293b; color: #cbd5e1; }
.fade-enter-active, .fade-leave-active { transition: opacity .18s ease; }
.fade-enter-active .modal-card, .fade-enter-active > section { transition: transform .18s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.fade-enter-from .modal-card, .fade-enter-from > section { transform: translateY(8px) scale(.99); }
</style>
