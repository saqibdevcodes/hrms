<template>
  <aside
    :class="[
      'fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-99999 border-r border-gray-200',
      {
        'lg:w-[300px]': isExpanded || isMobileOpen || isHovered,
        'lg:w-[90px]': !isExpanded && !isHovered,
        'translate-x-0 w-[290px]': isMobileOpen,
        '-translate-x-full': !isMobileOpen,
        'lg:translate-x-0': true,
      },
    ]"
    @mouseenter="!isExpanded && (isHovered = true)"
    @mouseleave="isHovered = false"
  >
    <div :class="['py-8 flex', !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-center']">
      <router-link to="/" @click="isMobileOpen = false">
        <div class="text-gray-900 dark:text-white text-xl font-bold">iris-HRMS</div>
      </router-link>
    </div>
    <div class="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
      <nav class="mb-6">
        <div class="flex flex-col gap-4">
          <div v-for="(menuGroup, groupIndex) in menuGroups" :key="groupIndex">
            <h2
              :class="[
                'mb-4 text-xs uppercase flex leading-[20px] text-gray-400',
                !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start',
              ]"
            >
              <template v-if="isExpanded || isHovered || isMobileOpen">
                {{ menuGroup.title }}
              </template>
              <HorizontalDots v-else />
            </h2>
            <ul class="flex flex-col gap-1">
              <li v-for="(item, index) in menuGroup.items" :key="item.name">
                <button
                  v-if="item.subItems"
                  @click="toggleSubmenu(groupIndex, index)"
                  :class="[
                    'menu-item group w-full',
                    {
                      'menu-item-active': isSubmenuOpen(groupIndex, index),
                      'menu-item-inactive': !isSubmenuOpen(groupIndex, index),
                    },
                    !isExpanded && !isHovered ? 'lg:justify-center' : 'lg:justify-start',
                  ]"
                >
                  <span
                    :class="[
                      isSubmenuOpen(groupIndex, index)
                        ? 'menu-item-icon-active'
                        : 'menu-item-icon-inactive',
                    ]"
                  >
                    <component :is="item.icon" />
                  </span>
                  <span v-if="isExpanded || isHovered || isMobileOpen" class="menu-item-text">{{
                    item.name
                  }}</span>
                  <ChevronDownIcon
                    v-if="isExpanded || isHovered || isMobileOpen"
                    :class="[
                      'ml-auto w-5 h-5 transition-transform duration-200',
                      {
                        'rotate-180 text-brand-500': isSubmenuOpen(groupIndex, index),
                      },
                    ]"
                  />
                </button>
                <router-link
                  v-else-if="item.path"
                  :to="item.path"
                  @click="isMobileOpen = false"
                  :class="[
                    'menu-item group',
                    {
                      'menu-item-active': isActive(item.path),
                      'menu-item-inactive': !isActive(item.path),
                    },
                  ]"
                >
                  <span
                    :class="[
                      isActive(item.path) ? 'menu-item-icon-active' : 'menu-item-icon-inactive',
                    ]"
                  >
                    <component :is="item.icon" />
                  </span>
                  <span v-if="isExpanded || isHovered || isMobileOpen" class="menu-item-text">{{
                    item.name
                  }}</span>
                </router-link>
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
                    <ul class="mt-2 space-y-1 ml-9">
                      <li v-for="subItem in item.subItems" :key="subItem.name">
                        <router-link
                          :to="subItem.path"
                          @click="isMobileOpen = false"
                          :class="[
                            'menu-dropdown-item',
                            {
                              'menu-dropdown-item-active': isActive(subItem.path),
                              'menu-dropdown-item-inactive': !isActive(subItem.path),
                            },
                          ]"
                        >
                          {{ subItem.name }}
                          <span class="flex items-center gap-1 ml-auto">
                            <span
                              v-if="subItem.new"
                              :class="[
                                'menu-dropdown-badge',
                                {
                                  'menu-dropdown-badge-active': isActive(subItem.path),
                                  'menu-dropdown-badge-inactive': !isActive(subItem.path),
                                },
                              ]"
                            >
                              new
                            </span>
                            <span
                              v-if="subItem.pro"
                              :class="[
                                'menu-dropdown-badge',
                                {
                                  'menu-dropdown-badge-active': isActive(subItem.path),
                                  'menu-dropdown-badge-inactive': !isActive(subItem.path),
                                },
                              ]"
                            >
                              pro
                            </span>
                          </span>
                        </router-link>
                      </li>
                    </ul>
                  </div>
                </transition>
              </li>
            </ul>
          </div>
        </div>
      </nav>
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
  PieChartIcon,
  ChevronDownIcon,
  HorizontalDots,
  TableIcon,
  ListIcon,
  PlugInIcon,
  BoxIcon,
  UserGroupIcon,
  SupportIcon,
  moneyIcon,
  CpuChipIcon,
  PageIcon,
  MailIcon,
  FolderIcon,
  TaskIcon,
  ClockIcon,
  DraftIcon,
  BarChartIcon,
  BoxCubeIcon,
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
    title: 'Super Admin Core',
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
        icon: ClockIcon,
        name: 'Attendance Policy & Timings',
        path: '/attendance-policy-settings',
      },
      {
        name: 'PDRs',
        icon: DocsIcon,
        path: '/employee-pdrs',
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
        icon: SupportIcon,
        name: 'ZKTeco Devices',
        path: '/zkteco-devices',
      },
      {
        icon: moneyIcon,
        name: 'Advance Salary',
        path: '/advance-salary',
      },
      {
        icon: TableIcon,
        name: 'Payroll',
        path: '/payroll',
      },
      {
        icon: PieChartIcon,
        name: 'Performance',
        path: '/performance',
      },
      {
        icon: CalenderIcon,
        name: 'Event Management',
        path: '/events',
      },
      {
        icon: PlugInIcon,
        name: 'Event Masters',
        path: '/event-masters',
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
        icon: BoxCubeIcon,
        name: 'Asset & Inventory',
        path: '/asset-management',
        new: true,
      },
      {
        icon: moneyIcon,
        name: 'Expense Claims',
        path: '/expense-claims',
        new: true,
      },
      {
        icon: BarChartIcon,
        name: 'OKRs & Goals',
        path: '/okrs-goals',
        new: true,
      },
    ],
  },
  // {
  //   title: "System",
  //   items: [
  //     {
  //       icon: UserCircleIcon,
  //       name: "Profile",
  //       path: "/profile",
  //     },
  //     {
  //       name: "Forms",
  //       icon: ListIcon,
  //       subItems: [
  //         { name: "Form Elements", path: "/form-elements", pro: false },
  //       ],
  //     },
  //     {
  //       name: "Tables",
  //       icon: TableIcon,
  //       subItems: [{ name: "Basic Tables", path: "/basic-tables", pro: false }],
  //     },
  //     {
  //       name: "Pages",
  //       icon: PageIcon,
  //       subItems: [
  //         { name: "Blank Page", path: "/blank", pro: false },
  //         { name: "404 Page", path: "/error-404", pro: false },
  //       ],
  //     },
  //   ],
  // },
  // {
  //   title: "Others",
  //   items: [
  //     {
  //       icon: PieChartIcon,
  //       name: "Charts",
  //       subItems: [
  //         { name: "Line Chart", path: "/line-chart", pro: false },
  //         { name: "Bar Chart", path: "/bar-chart", pro: false },
  //       ],
  //     },
  //     {
  //       icon: BoxCubeIcon,
  //       name: "Ui Elements",
  //       subItems: [
  //         { name: "Alerts", path: "/alerts", pro: false },
  //         { name: "Avatars", path: "/avatars", pro: false },
  //         { name: "Badge", path: "/badge", pro: false },
  //         { name: "Buttons", path: "/buttons", pro: false },
  //         { name: "Images", path: "/images", pro: false },
  //         { name: "Videos", path: "/videos", pro: false },
  //       ],
  //     },
  //     {
  //       icon: PlugInIcon,
  //       name: "Authentication",
  //       subItems: [
  //         { name: "Signin", path: "/signin", pro: false },
  //         { name: "Signup", path: "/signup", pro: false },
  //       ],
  //     },
  //     // ... Add other menu items here
  //   ],
  // },
]

const isActive = (path: string): boolean => route.path === path

const toggleSubmenu = (groupIndex: number, itemIndex: number): void => {
  const key = `${groupIndex}-${itemIndex}`
  openSubmenu.value = openSubmenu.value === key ? null : key
}

const isAnySubmenuRouteActive = computed(() => {
  return menuGroups.some((group) =>
    group.items.some(
      (item) => item.subItems && item.subItems.some((subItem: SubMenuItem) => isActive(subItem.path)),
    ),
  )
})

const isSubmenuOpen = (groupIndex: number, itemIndex: number): boolean => {
  const key = `${groupIndex}-${itemIndex}`
  return (
    openSubmenu.value === key ||
    (isAnySubmenuRouteActive.value &&
      (menuGroups[groupIndex].items[itemIndex].subItems?.some((subItem: SubMenuItem) => isActive(subItem.path)) ?? false))
  )
}

const startTransition = (el: Element): void => {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = 'auto'
  const height = htmlEl.scrollHeight
  htmlEl.style.height = '0px'
  htmlEl.offsetHeight // force reflow
  htmlEl.style.height = height + 'px'
}

const endTransition = (el: Element): void => {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = ''
}
</script>
