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
    <div class="p-1 sm:p-6 flex flex-col gap-2">
      <!-- Minimal Page Header Block -->
      <div
        class="bg-white dark:bg-gray-900 rounded-md border border-slate-200/80 dark:border-gray-800 p-4 shadow-sm"
      >
        <h1 class="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          User Profile
        </h1>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-gray-400 mt-0.5">
          Manage your personal information and account settings
        </p>
      </div>

      <!-- Core Content Multi-Column Grid Grid -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-2 items-start">
        <!-- Identity & Primary Info Grid Column -->
        <div class="flex flex-col gap-2">
          <ProfileCard />
          <PersonalInfoCard />
        </div>

        <!-- Location & Credentials Grid Column -->
        <div class="flex flex-col gap-2">
          <AddressCard />
          <PasswordChangeCard />
        </div>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { useAuthStore } from '../../stores/authStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import ProfileCard from '../../components/profile/ProfileCard.vue'
import PersonalInfoCard from '../../components/profile/PersonalInfoCard.vue'
import AddressCard from '../../components/profile/AddressCard.vue'
import PasswordChangeCard from '../../components/profile/PasswordChangeCard.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'

const authStore = useAuthStore()
</script>
