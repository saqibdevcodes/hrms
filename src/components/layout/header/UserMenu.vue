<template>
  <div class="relative" ref="dropdownRef">
    <button
      class="flex items-center text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
      @click.prevent="toggleDropdown"
    >
      <span
        class="mr-2.5 overflow-hidden rounded-full h-9 w-9 border border-slate-200/60 dark:border-gray-800 shadow-sm block"
      >
        <!-- Profile Picture or Initials -->
        <img
          v-if="profilePictureUrl"
          :src="profilePictureUrl"
          :alt="authStore.getUserDisplayName || 'User'"
          class="w-full h-full object-cover"
          @error="handleImageError"
        />
        <div
          v-else
          class="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs tracking-wider"
        >
          {{ userInitials }}
        </div>
      </span>

      <span class="block mr-1 font-semibold text-sm text-slate-800 dark:text-gray-200">
        {{ authStore.currentUser?.employee?.firstName || 'User' }}
      </span>

      <ChevronDownIcon
        class="w-4 h-4 text-slate-400 transition-transform duration-200"
        :class="{ 'rotate-180': dropdownOpen }"
      />
    </button>

    <!-- Dropdown Menu Layer -->
    <div
      v-if="dropdownOpen"
      class="absolute right-0 mt-2.5 flex w-64 flex-col rounded-md border border-slate-200/80 bg-white p-2 shadow-xl dark:border-gray-800 dark:bg-gray-900 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
    >
      <!-- Identity Profile Meta Section -->
      <div class="px-3 py-2.5 border-b border-slate-100 dark:border-gray-800/80">
        <span class="block font-bold text-sm text-slate-900 dark:text-white truncate">
          {{ authStore.getUserDisplayName }}
        </span>
        <span class="block text-xs text-slate-400 dark:text-gray-500 truncate mt-0.5">
          {{ authStore.currentUser?.email }}
        </span>

        <div
          class="mt-2 space-y-0.5 border-t border-dashed border-slate-100 dark:border-gray-800/60 pt-2 text-[11px] font-medium text-slate-500 dark:text-gray-400"
        >
          <div class="truncate">
            <span class="text-slate-400 dark:text-gray-500">Role:</span>
            {{ authStore.getUserRoleDisplay }}
          </div>
          <div class="truncate">
            <span class="text-slate-400 dark:text-gray-500">Pos:</span>
            {{
              authStore.currentUser?.employee?.designation || authStore.currentUser?.designation
            }}
            {{ authStore.currentUser?.userRank }}
          </div>
          <div
            v-if="authStore.currentUser?.employeeId"
            class="text-blue-600 dark:text-blue-400 font-semibold"
          >
            ID: {{ authStore.currentUser.employeeId }}
          </div>
        </div>
      </div>

      <!-- Navigation Router Elements Group -->
      <ul class="flex flex-col gap-0.5 py-1.5 border-b border-slate-100 dark:border-gray-800/80">
        <li v-for="item in menuItems" :key="item.href">
          <router-link
            :to="item.href"
            class="flex items-center gap-2.5 px-3 py-2 font-semibold text-xs text-slate-600 dark:text-gray-400 rounded-md group transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white"
          >
            <component
              :is="item.icon"
              class="w-4 h-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-gray-300 transition-colors"
            />
            <span>{{ item.text }}</span>
          </router-link>
        </li>
      </ul>

      <!-- Operational Sign-out Trigger Actions -->
      <div class="p-1 mt-1">
        <button
          @click="signOut"
          class="flex items-center gap-2.5 w-full px-2.5 py-2 font-semibold text-xs text-rose-600 dark:text-rose-400 rounded-md group transition-colors hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer text-left"
        >
          <LogoutIcon
            class="w-4 h-4 text-rose-400 group-hover:text-rose-600 dark:group-hover:text-rose-300 transition-colors"
          />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { UserCircleIcon, ChevronDownIcon, LogoutIcon, SettingsIcon, InfoCircleIcon } from '@/icons'
import { RouterLink } from 'vue-router'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()
const dropdownOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)
const imageError = ref(false)

// User initials for fallback
const userInitials = computed(() => {
  const firstName =
    authStore.currentUser?.firstName || authStore.currentUser?.employee?.firstName || ''
  const lastName =
    authStore.currentUser?.lastName || authStore.currentUser?.employee?.lastName || ''
  return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || 'U'
})

// Get the profile picture URL
const profilePictureUrl = computed(() => {
  if (imageError.value) return null
  // Check multiple possible locations for profile picture
  const picture =
    authStore.currentUser?.profilePicture ||
    authStore.currentUser?.employee?.profilePicture ||
    (authStore.currentUser as any)?.userD?.profilePicture ||
    authStore.currentUser?.avatar
  if (!picture) return null
  // If it's already a full URL (e.g., Cloudinary), return as-is
  if (picture.startsWith('http://') || picture.startsWith('https://')) {
    return picture
  }
  // Otherwise, prepend the API base URL for local uploads
  const baseUrl = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:3000'
  return `${baseUrl}${picture}`
})

// Handle image load error
const handleImageError = () => {
  imageError.value = true
}

const menuItems = [{ href: '/profile', icon: UserCircleIcon, text: 'Edit profile' }]

const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value
}

const closeDropdown = () => {
  dropdownOpen.value = false
}

const signOut = async () => {
  await authStore.logout()
  closeDropdown()
  router.push('/login')
}

const handleClickOutside = (event: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
