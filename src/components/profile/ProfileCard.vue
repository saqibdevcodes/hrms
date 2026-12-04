<template>
  <div
    class="bg-white dark:bg-gray-900 border border-slate-200/80 dark:border-gray-800 rounded-md p-4 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
      <!-- Left side Identity Unit -->
      <div
        class="flex flex-col sm:flex-row items-center gap-3.5 text-center sm:text-left w-full sm:w-auto"
      >
        <!-- Avatar Wrapper with Action Overlay -->
        <div
          class="relative w-14 h-14 shrink-0 rounded-full overflow-hidden group bg-slate-100 dark:bg-gray-800 border border-slate-100 dark:border-gray-700"
        >
          <img
            v-if="profilePictureUrl"
            :src="profilePictureUrl"
            :alt="authStore.getUserDisplayName"
            class="w-full h-full object-cover"
            @error="handleImageError"
          />
          <div
            v-else
            class="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-lg font-bold"
          >
            {{ userInitials }}
          </div>

          <!-- Edit Avatar Trigger Overlay -->
          <button
            @click="profilePictureInput?.click()"
            class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-150 text-white cursor-pointer"
            title="Change profile picture"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </button>
          <input
            ref="profilePictureInput"
            type="file"
            accept="image/*"
            @change="handleProfilePictureUpload"
            class="hidden"
          />
        </div>

        <!-- Meta Text Block -->
        <div class="space-y-0.5 min-w-0">
          <h4 class="text-base font-bold text-slate-900 dark:text-white truncate">
            {{ authStore.getUserDisplayName }}
          </h4>
          <div
            class="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-gray-400 font-medium"
          >
            <span>{{ authStore.currentUser?.employee?.position || 'Employee' }}</span>
            <span class="text-slate-300 dark:text-gray-700 font-normal">•</span>
            <span class="font-mono">{{
              authStore.currentUser?.employee?.employeeId || 'ID: N/A'
            }}</span>
            <template v-if="authStore.currentUser?.employee?.department">
              <span class="text-slate-300 dark:text-gray-700 font-normal">•</span>
              <span class="truncate">{{ authStore.currentUser?.employee?.department }}</span>
            </template>
          </div>
        </div>
      </div>

      <!-- Right side Action Quick Toolbar Component Group -->
      <div
        class="flex items-center gap-1 shrink-0 bg-slate-50 dark:bg-gray-800/40 p-1 rounded-md border border-slate-100 dark:border-gray-800"
      >
        <a
          v-if="authStore.currentUser?.email"
          :href="`mailto:${authStore.currentUser.email}`"
          class="inline-flex items-center justify-center p-2 rounded-md text-slate-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-sm shadow-transparent hover:shadow-slate-200/50"
          title="Send Business Email"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </a>

        <a
          v-if="authStore.currentUser?.employee?.phone"
          :href="`tel:${authStore.currentUser?.employee?.phone}`"
          class="inline-flex items-center justify-center p-2 rounded-md text-slate-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-sm shadow-transparent hover:shadow-slate-200/50"
          title="Call Mobile"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
            />
          </svg>
        </a>

        <button
          v-if="authStore.currentUser?.email"
          @click="openEmail(authStore.currentUser.email)"
          class="inline-flex items-center justify-center p-2 rounded-md text-slate-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-sm shadow-transparent hover:shadow-slate-200/50"
          title="View Secondary/Personal Email"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import api from '../../utils/axios'
import Swal from 'sweetalert2'

const authStore = useAuthStore()
const imageError = ref(false)
const profilePictureInput = ref<HTMLInputElement | null>(null)

// Computed user initials
const userInitials = computed(() => {
  if (!authStore.currentUser) return 'IC'
  const firstName = authStore.currentUser.firstName || ''
  const lastName = authStore.currentUser.lastName || ''
  return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || 'IC'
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
  console.log('baseUrl', baseUrl + picture)
  return `${baseUrl}${picture}`
})

// Handle image load error
const handleImageError = () => {
  imageError.value = true
}

// Profile form reactive data
const profileForm = ref({
  firstName: '',
  lastName: '',
  email: '',
  personalEmail: '',
  personalMobile: '',
})

// Watch for user changes and update form
watch(
  () => authStore.currentUser,
  (user) => {
    if (user) {
      profileForm.value = {
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        personalEmail: user.personalEmail || '',
        personalMobile: user.personalMobile || '',
      }
    }
  },
  { immediate: true },
)

// Helper function for opening email
const openEmail = (email: string) => {
  window.open(`mailto:${email}`, '_blank')
}

// Handle profile picture upload
const handleProfilePictureUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  // Validate file type
  if (!file.type.startsWith('image/')) {
    await Swal.fire({
      icon: 'warning',
      title: 'Invalid File',
      text: 'Please select a valid image file.',
      confirmButtonColor: '#4F46E5',
    })
    return
  }

  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    await Swal.fire({
      icon: 'warning',
      title: 'File Too Large',
      text: 'Please select an image smaller than 5MB.',
      confirmButtonColor: '#4F46E5',
    })
    return
  }

  // Show loading
  Swal.fire({
    title: 'Uploading...',
    text: 'Please wait while we upload your profile picture.',
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading()
    },
  })

  try {
    const formData = new FormData()
    formData.append('profilePicture', file)

    const response = await api.post('/auth/upload-profile-picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    if (response.data.success) {
      await authStore.fetchUserProfile()
      imageError.value = false

      await Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Profile picture updated successfully!',
        confirmButtonColor: '#4F46E5',
        timer: 2000,
      })
    }
  } catch (error: any) {
    console.error('Error uploading profile picture:', error)
    await Swal.fire({
      icon: 'error',
      title: 'Upload Failed',
      text: error.response?.data?.message || 'Failed to upload profile picture. Please try again.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    // Reset input
    if (profilePictureInput.value) {
      profilePictureInput.value.value = ''
    }
  }
}
</script>

<style scoped>
.social-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  border: 1px solid #d1d5db;
  background-color: white;
  color: #6b7280;
  transition: all 0.2s;
}

.social-button:hover {
  background-color: #f9fafb;
  color: #4b5563;
}

:global(.dark) .social-button {
  border-color: #374151;
  background-color: #1f2937;
  color: #9ca3af;
}

:global(.dark) .social-button:hover {
  background-color: rgba(255, 255, 255, 0.03);
  color: #d1d5db;
}

.edit-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.5rem;
  background-color: #6366f1;
  padding: 0.625rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: white;
  transition: background-color 0.2s;
}

.edit-button:hover {
  background-color: #4f46e5;
}
</style>
