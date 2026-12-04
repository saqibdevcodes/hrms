<template>
  <aside
    :class="[
      'fixed top-0 left-0 z-99999 lg:z-50 flex flex-col h-screen bg-white transition-all duration-300 ease-in-out shadow-xl dark:bg-slate-900 rounded-r-lg overflow-hidden ',
      {
        'w-64': isExpanded || isMobileOpen || isHovered,
        'w-20': !isExpanded && !isHovered,
        'translate-x-0': isMobileOpen,
        '-translate-x-full lg:translate-x-0': !isMobileOpen,
      },
    ]"
    @mouseenter="!isExpanded && (isHovered = true)"
    @mouseleave="isHovered = false"
  >
    <!-- Logo Section -->
    <div
      :class="[
        'h-20 flex items-center px-6 border-b border-slate-50 dark:border-slate-800/50',
        !isExpanded && !isHovered ? 'justify-center' : 'justify-between',
      ]"
    >
      <router-link
        to="/"
        class="flex items-center gap-3 focus:outline-none"
        @click="isMobileOpen = false"
      >
        <div
          class="flex items-center justify-center w-12 h-12 rounded-md !bg-white text-white dark:text-slate-900 shrink-0"
        >
          <!-- Inline Minimal Logo SVG or App Icon -->
          <img
            src="/images/logo/Iris-Logo-12.png"
            alt="Iris"
            class="w-9 h-9 object-contain inverted-dark"
          />
        </div>
        <span
          v-if="isExpanded || isHovered || isMobileOpen"
          class="text-sm font-semibold tracking-wider text-slate-800 dark:text-slate-100 uppercase layout-title"
        >
          Iris HRMS
        </span>
      </router-link>
    </div>

    <!-- Navigation Menu -->
    <div class="flex-1 overflow-y-auto py-6 px-4 space-y-7 no-scrollbar">
      <div v-for="(menuGroup, groupIndex) in menuGroups" :key="groupIndex" class="space-y-2">
        <!-- Group Title -->
        <h3
          v-if="isExpanded || isHovered || isMobileOpen"
          class="px-3 text-[11px] font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500"
        >
          {{ menuGroup.title }}
        </h3>
        <div v-else class="flex justify-center my-2">
          <div class="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <!-- Group Items -->
        <ul class="space-y-1">
          <li v-for="(item, index) in menuGroup.items" :key="item.name">
            <!-- Parent Item with Submenu -->
            <div v-if="item.subItems">
              <button
                @click="toggleSubmenu(groupIndex, index)"
                :class="[
                  'w-full relative flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 group focus:outline-none',
                  isSubmenuOpen(groupIndex, index)
                    ? 'bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-50'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 hover:text-slate-900 dark:hover:text-slate-100',
                  !isExpanded && !isHovered ? 'justify-center' : 'justify-start',
                ]"
              >
                <component
                  :is="item.icon"
                  :class="[
                    'w-5 h-5 shrink-0 transition-colors duration-200',
                    isSubmenuOpen(groupIndex, index)
                      ? 'text-slate-900 dark:text-slate-50'
                      : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300',
                  ]"
                />
                <span
                  v-if="isExpanded || isHovered || isMobileOpen"
                  class="transition-opacity duration-200 workflow-text"
                >
                  {{ item.name }}
                </span>
                <ChevronDownIcon
                  v-if="isExpanded || isHovered || isMobileOpen"
                  :class="[
                    'ml-auto w-4 h-4 transition-transform duration-200',
                    { 'rotate-180 text-indigo-500': isSubmenuOpen(groupIndex, index) },
                  ]"
                />
              </button>

              <!-- Submenu Items Dropdown -->
              <transition
                @enter="startTransition"
                @after-enter="endTransition"
                @before-leave="startTransition"
                @after-leave="endTransition"
              >
                <div
                  v-show="
                    isSubmenuOpen(groupIndex, index) && (isExpanded || isHovered || isMobileOpen)
                  "
                >
                  <ul class="mt-1 space-y-1 ml-7">
                    <li v-for="subItem in item.subItems" :key="subItem.name">
                      <router-link
                        :to="subItem.path"
                        @click="isMobileOpen = false"
                        :class="[
                          'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200',
                          isActive(subItem.path)
                            ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-semibold'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50/40 dark:hover:bg-slate-800/20',
                        ]"
                      >
                        <span>{{ subItem.name }}</span>
                        <span
                          v-if="subItem.new"
                          class="ml-auto px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400"
                        >
                          New
                        </span>
                      </router-link>
                    </li>
                  </ul>
                </div>
              </transition>
            </div>

            <!-- Single Item Link — Featured (Event Management) -->
            <router-link
              v-else-if="item.path && item.featured"
              :to="item.path"
              @click="isMobileOpen = false"
              :class="[
                'relative flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-300 group focus:outline-none overflow-hidden',
                isActive(item.path)
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-gradient-to-r from-violet-500/10 to-indigo-500/10 text-violet-700 dark:text-violet-300 hover:from-violet-500/20 hover:to-indigo-500/20 hover:shadow-md hover:shadow-indigo-400/20 border border-violet-200/50 dark:border-violet-700/30',
                !isExpanded && !isHovered ? 'justify-center' : 'justify-start',
              ]"
            >
              <!-- Glowing bg pulse (active only) -->
              <span
                v-if="isActive(item.path)"
                class="absolute inset-0 bg-gradient-to-r from-violet-600/20 to-indigo-600/20 blur-lg pointer-events-none"
              />

              <!-- Active left bar with gradient -->
              <div
                v-if="isActive(item.path)"
                class="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-white/70"
              />

              <!-- Icon wrapper with gradient ring -->
              <span
                :class="[
                  'relative flex items-center justify-center w-6 h-6 rounded-lg shrink-0 transition-all duration-300',
                  isActive(item.path)
                    ? 'bg-white/20'
                    : 'bg-gradient-to-br from-violet-400/20 to-indigo-400/20 group-hover:from-violet-400/30 group-hover:to-indigo-400/30',
                ]"
              >
                <component
                  :is="item.icon"
                  :class="[
                    'w-4 h-4 transition-all duration-300',
                    isActive(item.path)
                      ? 'text-white'
                      : 'text-violet-600 dark:text-violet-400 group-hover:scale-110',
                  ]"
                />
                <!-- Sparkle pulse dot -->
                <span
                  class="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-white dark:border-slate-900 animate-pulse"
                />
              </span>

              <!-- Label + LIVE badge -->
              <span
                v-if="isExpanded || isHovered || isMobileOpen"
                class="flex items-center gap-2 flex-1 min-w-0 transition-opacity duration-200"
              >
                <span class="truncate">{{ item.name }}</span>
                <span
                  class="ml-auto flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase shrink-0"
                  :class="isActive(item.path)
                    ? 'bg-white/20 text-white'
                    : 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-sm'"
                >
                  <span class="w-1 h-1 rounded-full bg-emerald-300 animate-pulse" />
                  Live
                </span>
              </span>
            </router-link>

            <!-- Single Item Link — Normal -->
            <router-link
              v-else-if="item.path"
              :to="item.path"
              @click="isMobileOpen = false"
              :class="[
                'relative flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 group focus:outline-none',
                isActive(item.path)
                  ? 'bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-50'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 hover:text-slate-900 dark:hover:text-slate-100',
                !isExpanded && !isHovered ? 'justify-center' : 'justify-start',
              ]"
            >
              <!-- Active Indicator Bar -->
              <div
                v-if="isActive(item.path)"
                class="absolute left-0 top-3 bottom-3 w-1 rounded-r-md bg-slate-900 dark:bg-slate-100"
              />

              <!-- Menu Icon -->
              <component
                :is="item.icon"
                :class="[
                  'w-5 h-5 shrink-0 transition-colors duration-200',
                  isActive(item.path)
                    ? 'text-slate-900 dark:text-slate-50'
                    : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300',
                ]"
              />

              <!-- Menu Label -->
              <span
                v-if="isExpanded || isHovered || isMobileOpen"
                class="transition-opacity duration-200 workflow-text"
              >
                {{ item.name }}
              </span>
            </router-link>
          </li>
        </ul>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { Component } from 'vue'

import {
  GridIcon,
  CalenderIcon,
  UserCircleIcon,
  DocsIcon,
  ChevronDownIcon,
  HorizontalDots,
  ListIcon,
  PlugInIcon,
  BoxIcon,
  UserGroupIcon,
  moneyIcon,
  CpuChipIcon,
  PageIcon,
  MailIcon,
  FolderIcon,
  TaskIcon,
  SupportIcon,
  ClockIcon,
  DraftIcon,
  BarChartIcon,
  BoxCubeIcon,
  EventIcon,
} from '../../icons'

import { useSidebar } from '@/composables/useSidebar'

// Define types for menu items
interface MenuItem {
  icon: Component
  name: string
  path?: string
  subItems?: SubMenuItem[]
  new?: boolean
  pro?: boolean
  featured?: boolean
}

interface SubMenuItem {
  name: string
  path: string
  new?: boolean
  pro?: boolean
}

interface MenuGroup {
  title: string
  items: MenuItem[]
}

const route = useRoute()

const { isExpanded, isMobileOpen, isHovered, openSubmenu } = useSidebar()

const menuGroups: MenuGroup[] = [
  {
    title: 'HRMS Core',
    items: [
      {
        icon: GridIcon,
        name: 'Dashboard',
        path: '/',
      },
      {
        icon: UserCircleIcon,
        name: 'Employee Management',
        path: '/employees',
      },
      {
        icon: BoxCubeIcon,
        name: 'Company Management',
        path: '/companies',
      },
      {
        icon: BoxIcon,
        name: 'Department Management',
        path: '/departments',
      },
      {
        icon: UserGroupIcon,
        name: 'Designation Management',
        path: '/designations',
      },
      {
        icon: PlugInIcon,
        name: 'Employment Type Management',
        path: '/employment-types',
      },
      {
        icon: DocsIcon,
        name: 'Contract Type Management',
        path: '/contract-types',
      },
      {
        icon: CalenderIcon,
        name: 'Shift Management',
        path: '/shifts',
      },
      {
        icon: ListIcon,
        name: 'Leave Policy Management',
        path: '/leave-policies',
      },
      {
        icon: CalenderIcon,
        name: 'Attendance',
        path: '/attendance',
      },
      {
        icon: ListIcon,
        name: 'Leave Management',
        path: '/leave-management',
      },
      {
        icon: ListIcon,
        name: 'Off Days',
        path: '/off-days',
      },
      {
        icon: moneyIcon,
        name: 'Advance Salary',
        path: '/advance-salary',
      },
      {
        icon: EventIcon,
        name: 'Event Management',
        path: '/events',
        featured: true,
      },
      {
        name: 'PDR Management',
        icon: DocsIcon,
        path: '/employee-pdrs',
      },
      {
        icon: DocsIcon,
        name: 'Policies',
        path: '/policies',
      },
      {
        icon: SupportIcon,
        name: 'Helpdesk Tickets',
        path: '/tickets',
        featured: true,
      },
    ],
  },
  {
    title: 'Upcoming Features',
    items: [
      {
        icon: DraftIcon,
        name: 'Letter Generator',
        path: '/letter-generator',
        new: true,
      },
      {
        icon: UserGroupIcon,
        name: 'Interview',
        subItems: [
          {
            name: 'Interview Docs (Dept Wise)',
            path: '/interview/docs',
            new: true,
          },
          {
            name: 'Candidate Pipeline',
            path: '/interview/candidates',
            new: true,
          },
          {
            name: 'Feedback & Scorecards',
            path: '/interview/feedback',
            new: true,
          },
        ],
      },
      {
        icon: CpuChipIcon,
        name: 'LMS',
        path: '/lms',
        new: true,
      },
      {
        icon: PageIcon,
        name: 'Notes',
        path: '/notes',
        new: true,
      },
      {
        icon: MailIcon,
        name: 'Bulk Emailing',
        path: '/bulk-emailing',
        new: true,
      },
      {
        icon: FolderIcon,
        name: 'Onboarding & Dept Docs',
        path: '/onboarding-docs',
        new: true,
      },
      {
        icon: CalenderIcon,
        name: 'Calendar',
        path: '/calendar-events',
        new: true,
      },
      {
        icon: TaskIcon,
        name: 'To Do',
        path: '/to-do',
        new: true,
      },
      {
        icon: ClockIcon,
        name: 'Notice Period Tracker',
        path: '/notice-period-tracker',
        new: true,
      },
      {
        icon: DraftIcon,
        name: 'Resignation',
        path: '/resignation',
        new: true,
      },
      {
        icon: moneyIcon,
        name: 'Expense Claims',
        path: '/expense-claims',
        new: true,
      },
    ],
  },
]

const isActive = (path: string): boolean => route.path === path

const toggleSubmenu = (groupIndex: number, itemIndex: number): void => {
  const key = `${groupIndex}-${itemIndex}`
  openSubmenu.value = openSubmenu.value === key ? null : key
}

const isAnySubmenuRouteActive = computed(() => {
  return menuGroups.some((group) =>
    group.items.some(
      (item) =>
        item.subItems && item.subItems.some((subItem: SubMenuItem) => isActive(subItem.path)),
    ),
  )
})

const isSubmenuOpen = (groupIndex: number, itemIndex: number): boolean => {
  const key = `${groupIndex}-${itemIndex}`
  return (
    openSubmenu.value === key ||
    (isAnySubmenuRouteActive.value &&
      (menuGroups[groupIndex].items[itemIndex].subItems?.some((subItem: SubMenuItem) =>
        isActive(subItem.path),
      ) ??
        false))
  )
}

const startTransition = (el: Element): void => {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = 'auto'
  const height = htmlEl.scrollHeight
  htmlEl.style.height = '0px'
  htmlEl.offsetHeight
  htmlEl.style.height = height + 'px'
}

const endTransition = (el: Element): void => {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = ''
}
</script>
