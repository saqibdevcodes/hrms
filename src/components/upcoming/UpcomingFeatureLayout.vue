<template>
  <component
    :is="
      authStore.isSuperAdmin
        ? SuperAdminLayout
        : authStore.isAdmin || authStore.isHR
          ? AdminLayout
          : UserLayout
    "
  >
    <div class="p-6 space-y-6">
      <!-- Header Banner -->
      <div
        class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800"
      >
        <!-- Background Decorative Elements -->
        <div
          class="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"
        ></div>
        <div
          class="absolute right-40 top-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"
        ></div>

        <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div class="space-y-3 max-w-2xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-indigo-300 text-xs font-semibold uppercase tracking-wider">
              <span class="w-2 h-2 rounded-full bg-indigo-400 animate-ping"></span>
              Upcoming Feature
            </div>
            <h1 class="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              {{ title }}
            </h1>
            <p class="text-slate-300 text-sm leading-relaxed">
              {{ description }}
            </p>

            <!-- Department Specific Highlight for New Comers Docs -->
            <div
              v-if="departmentContext"
              class="mt-4 p-3.5 bg-blue-900/40 border border-blue-500/30 rounded-lg text-xs text-blue-200 flex items-center gap-2.5"
            >
              <svg class="w-5 h-5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span>
                <strong>Department Context Enabled:</strong> Automatically presents specialized onboarding documentation and guidelines tailored to your assigned department (<strong>{{ authStore.currentUser?.department || 'Your Department' }}</strong>).
              </span>
            </div>
          </div>

          <!-- Feature Status Pill -->
          <div class="shrink-0 bg-slate-800/80 backdrop-blur border border-slate-700 p-4 rounded-xl text-center min-w-[200px]">
            <div class="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Development Status</div>
            <div class="text-lg font-bold text-amber-400 flex items-center justify-center gap-2">
              <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Under Construction
            </div>
            <p class="text-[11px] text-slate-400 mt-1">HR & Admin Early Access</p>
          </div>
        </div>
      </div>

      <!-- Feature Content Preview Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Main Preview Container -->
        <div class="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 class="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <svg class="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Feature Capabilities & Preview
            </h2>
            <span class="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-semibold px-2.5 py-1 rounded-md">
              Target Release: Q3 2026
            </span>
          </div>

          <!-- Feature Description Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              v-for="(feature, idx) in features"
              :key="idx"
              class="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-lg space-y-2 hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors"
            >
              <div class="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm">
                {{ idx + 1 }}
              </div>
              <h3 class="font-bold text-slate-900 dark:text-white text-sm">
                {{ feature.title }}
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {{ feature.description }}
              </p>
            </div>
          </div>

          <!-- Interactive Notification Box -->
          <div class="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div class="text-center sm:text-left">
              <div class="font-bold text-slate-900 dark:text-white text-sm">Want early beta access?</div>
              <div class="text-xs text-slate-500 dark:text-slate-400">Receive an instant email update as soon as this module goes live.</div>
            </div>
            <button
              @click="toggleNotify"
              class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm shrink-0 flex items-center gap-2"
            >
              <svg v-if="notified" class="w-4 h-4 text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span>{{ notified ? 'Subscribed to Updates' : 'Get Launch Notification' }}</span>
            </button>
          </div>
        </div>

        <!-- Sidebar Timeline & Specs -->
        <div class="space-y-6">
          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h3 class="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Implementation Milestones
            </h3>
            <div class="space-y-3 relative before:absolute before:inset-0 before:left-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              <div class="relative pl-6 space-y-0.5">
                <div class="absolute left-0 top-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900"></div>
                <div class="text-xs font-bold text-slate-800 dark:text-slate-200">System Architecture & Design</div>
                <div class="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Completed</div>
              </div>
              <div class="relative pl-6 space-y-0.5">
                <div class="absolute left-0 top-1 w-4 h-4 rounded-full bg-amber-500 border-2 border-white dark:border-slate-900 animate-pulse"></div>
                <div class="text-xs font-bold text-slate-800 dark:text-slate-200">Backend API Integration</div>
                <div class="text-[11px] text-amber-600 dark:text-amber-400 font-medium">In Progress</div>
              </div>
              <div class="relative pl-6 space-y-0.5">
                <div class="absolute left-0 top-1 w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 border-2 border-white dark:border-slate-900"></div>
                <div class="text-xs font-bold text-slate-400 dark:text-slate-500">Super Admin & HR Review</div>
                <div class="text-[11px] text-slate-400 dark:text-slate-500 font-medium">Upcoming</div>
              </div>
            </div>
          </div>

          </div>
        </div>
      </div>
    
  </component>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import UserLayout from '@/components/layout/UserLayout.vue'

defineProps<{
  title: string
  description: string
  departmentContext?: boolean
  features: Array<{ title: string; description: string }>
}>()

const authStore = useAuthStore()
const notified = ref(false)

const toggleNotify = () => {
  notified.value = !notified.value
}
</script>
