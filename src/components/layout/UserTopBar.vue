<template>
  <header
    class="sticky top-0 z-[1000] w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors"
  >
    <!-- Top Bar Primary Container -->
    <div class="max-w-[1700px] mx-auto px-3 sm:px-5 lg:px-7">
      <div class="flex items-center justify-between h-16 gap-3">
        <!-- Left: Logo & Brand + Role Badge -->
        <div class="flex items-center gap-3 sm:gap-4 shrink-0">
          <router-link
            to="/"
            class="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg p-1"
          >
            <div
              class="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 flex items-center justify-center p-1.5 shadow-sm group-hover:scale-105 transition-transform"
            >
              <img
                src="/images/logo/Iris-Logo-12.png"
                alt="Iris Logo"
                class="w-full h-full object-contain filter brightness-0 invert"
              />
            </div>
            <div class="flex flex-col">
              <span class="text-sm font-black tracking-wide text-slate-900 dark:text-white uppercase leading-tight">
                Iris HRMS
              </span>
              <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 leading-tight">
                Self Service Portal
              </span>
            </div>
          </router-link>

          <!-- Role Indicator Pill -->
          <div class="hidden sm:flex items-center">
            <span
              v-if="authStore.isManager"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 shadow-2xs"
            >
              <Users class="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Line Manager</span>
            </span>
            <span
              v-else
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 shadow-2xs"
            >
              <UserCheck class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Employee</span>
            </span>
          </div>
        </div>

        <!-- Center: Desktop Horizontal Navigation Links (Top Bar Navigation) -->
        <nav
          class="hidden xl:flex items-center gap-1 py-1 overflow-x-auto no-scrollbar"
          aria-label="Employee Top Navigation"
        >
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            :class="[
              'relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer select-none',
              isActive(item.path)
                ? 'bg-indigo-50/80 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60',
            ]"
          >
            <!-- Nav Item Icon -->
            <component
              :is="item.icon"
              class="w-4 h-4 transition-colors"
              :class="isActive(item.path) ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'"
            />

            <span>{{ item.name }}</span>

            <!-- Manager Context Badge -->
            <span
              v-if="item.badge"
              class="ml-1 px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-700"
            >
              {{ item.badge }}
            </span>

            <!-- Active Bottom Indicator Line -->
            <span
              v-if="isActive(item.path)"
              class="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-fade-in"
            />
          </router-link>
        </nav>

        <!-- Right: Actions, Theme, Notifications, User Menu, & Mobile Toggle -->
        <div class="flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeToggler />

          <NotificationMenu />

          <div class="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-0.5 hidden sm:block" />

          <UserMenu />

          <!-- Mobile / Tablet Hamburger Toggle Button -->
          <button
            @click="isMobileMenuOpen = !isMobileMenuOpen"
            class="flex xl:hidden items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            :title="isMobileMenuOpen ? 'Close Menu' : 'Open Menu'"
          >
            <X v-if="isMobileMenuOpen" class="w-5 h-5 text-slate-700 dark:text-slate-200" />
            <Menu v-else class="w-5 h-5 text-slate-700 dark:text-slate-200" />
          </button>
        </div>
      </div>
    </div>

    <!-- Secondary Tablet Nav Bar (for mid-sized screens md to xl) -->
    <div
      class="hidden md:flex xl:hidden px-4 sm:px-6 py-2 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 overflow-x-auto no-scrollbar gap-1"
    >
      <router-link
        v-for="item in navItems"
        :key="'tab-' + item.path"
        :to="item.path"
        :class="[
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all',
          isActive(item.path)
            ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-2xs font-bold'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white',
        ]"
      >
        <component :is="item.icon" class="w-3.5 h-3.5" />
        <span>{{ item.name }}</span>
      </router-link>
    </div>

    <!-- Mobile Navigation Drawer / Dropdown Menu (< md screens) -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="transform -translate-y-2 opacity-0"
      enter-to-class="transform translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="transform translate-y-0 opacity-100"
      leave-to-class="transform -translate-y-2 opacity-0"
    >
      <div
        v-if="isMobileMenuOpen"
        class="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl px-4 py-4 space-y-1.5 max-h-[80vh] overflow-y-auto"
      >
        <!-- Mobile User Role Header -->
        <div class="px-3 py-2 mb-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span
              v-if="authStore.isManager"
              class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
            >
              <Users class="w-3 h-3" />
              Line Manager
            </span>
            <span
              v-else
              class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200"
            >
              Employee Portal
            </span>
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
            {{ authStore.currentUser?.employee?.firstName || authStore.currentUser?.email }}
          </span>
        </div>

        <!-- Mobile Nav Items -->
        <router-link
          v-for="item in navItems"
          :key="'mobile-' + item.path"
          :to="item.path"
          @click="isMobileMenuOpen = false"
          :class="[
            'flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all',
            isActive(item.path)
              ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-bold border-l-4 border-indigo-600 dark:border-indigo-400'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white',
          ]"
        >
          <div class="flex items-center gap-2.5">
            <component
              :is="item.icon"
              class="w-4 h-4"
              :class="isActive(item.path) ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'"
            />
            <span>{{ item.name }}</span>
          </div>

          <span
            v-if="item.badge"
            class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200"
          >
            {{ item.badge }}
          </span>
        </router-link>
      </div>
    </transition>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import ThemeToggler from '../common/ThemeToggler.vue'
import NotificationMenu from './header/NotificationMenu.vue'
import UserMenu from './header/UserMenu.vue'
import {
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  Award,
  Banknote,
  Sparkles,
  LifeBuoy,
  BookOpen,
  Users,
  UserCheck,
  Menu,
  X,
} from 'lucide-vue-next'

const route = useRoute()
const authStore = useAuthStore()
const isMobileMenuOpen = ref(false)

// Close mobile drawer on route change
watch(
  () => route.path,
  () => {
    isMobileMenuOpen.value = false
  },
)

interface NavItem {
  name: string
  path: string
  icon: any
  badge?: string | null
}

const navItems = computed<NavItem[]>(() => {
  const isDirector = authStore.userRank === 'DIRECTOR'
  const isManager = authStore.isManager

  if (isDirector) {
    return [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard },
      { name: 'Employee PDRs', path: '/employee-pdrs', icon: Award },
      { name: 'Policies', path: '/policies', icon: BookOpen },
      { name: 'Helpdesk', path: '/tickets', icon: LifeBuoy },
    ]
  }

  return [
    {
      name: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
    },
    {
      name: isManager ? 'Attendance' : 'My Attendance',
      path: '/attendance',
      icon: CalendarCheck,
      badge: isManager ? 'Team' : null,
    },
    {
      name: isManager ? 'Leave Requests' : 'My Leaves',
      path: '/leave-management',
      icon: ClipboardList,
      badge: isManager ? 'Team' : null,
    },
    {
      name: 'PDR',
      path: '/employee-pdrs',
      icon: Award,
    },
    {
      name: 'Advance Salary',
      path: '/advance-salary',
      icon: Banknote,
    },
    {
      name: 'Events',
      path: '/events',
      icon: Sparkles,
    },
    {
      name: 'Helpdesk Tickets',
      path: '/tickets',
      icon: LifeBuoy,
    },
    {
      name: 'Company Policies',
      path: '/policies',
      icon: BookOpen,
    },
  ]
})

function isActive(path: string): boolean {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
