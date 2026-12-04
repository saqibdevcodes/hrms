<template>
  <aside
    :class="[
      'fixed top-0 left-0 z-99999 lg:z-50 flex flex-col h-screen bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 transition-all duration-300 ease-in-out',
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
          <li v-for="item in menuGroup.items" :key="item.name">
            <router-link
              :to="item.path"
              @click="isMobileOpen = false"
              :class="[
                'relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 group focus:outline-none',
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

<style scoped>
/* Dynamic hiding of scrollbars while retaining layout mechanics */
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>

<script setup lang="ts">
import { useRoute } from 'vue-router'

import {
  GridIcon,
  CalenderIcon,
  UserCircleIcon,
  ListIcon,
  HorizontalDots,
  moneyIcon,
  DocsIcon,
  ClockIcon,
} from '../../icons'
import { useSidebar } from '@/composables/useSidebar'
import { useAuthStore } from '@/stores'
import { LifeBuoy } from 'lucide-vue-next'

const authStore = useAuthStore()

interface MenuItem {
  icon: any
  name: string
  path: string
}

interface MenuGroup {
  title: string
  items: MenuItem[]
}

const route = useRoute()

const { isExpanded, isMobileOpen, isHovered } = useSidebar()

const menuGroups: MenuGroup[] = [
  {
    title: 'My Dashboard',
    items: [
      {
        icon: GridIcon,
        name: 'Dashboard',
        path: '/',
      },
    ],
  },
  {
    title: 'Self Service',
    items: [
      ...(authStore.userRank === 'DIRECTOR'
        ? [
            {
              icon: DocsIcon,
              name: 'Employee PDRs',
              path: '/employee-pdrs',
            },
          ]
        : [
            {
              icon: CalenderIcon,
              name: 'My Attendance',
              path: '/attendance',
            },
            {
              icon: ListIcon,
              name: 'My Leave Requests',
              path: '/leave-management',
            },
            {
              icon: DocsIcon,
              name: 'PDR',
              path: '/employee-pdrs',
            },

            {
              icon: moneyIcon,
              name: 'Advance Salary',
              path: '/advance-salary',
            },
            {
              icon: CalenderIcon,
              name: 'Event Management',
              path: '/events',
            },
          ]),
    ],
  },
  {
    title: 'Help & Support',
    items: [
      {
        icon: LifeBuoy,
        name: 'Helpdesk Tickets',
        path: '/tickets',
      },
    ],
  },
  {
    title: 'Profile',
    items: [
      {
        icon: UserCircleIcon,
        name: 'My Profile',
        path: '/profile',
      },
    ],
  },
  {
    title: 'Policies',
    items: [
      {
        icon: DocsIcon,
        name: 'Company Policies',
        path: '/policies',
      },
    ],
  },
]

const isActive = (path: string): boolean => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}
</script>
