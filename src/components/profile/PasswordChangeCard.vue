<template>
  <div
    class="bg-white dark:bg-gray-900 border border-slate-200/80 dark:border-gray-800 rounded-md p-5 shadow-sm"
  >
    <!-- Header Block Layer -->
    <div
      class="flex items-center justify-between border-b border-slate-100 dark:border-gray-800 pb-3 mb-4"
    >
      <div>
        <h3 class="text-base font-bold text-slate-900 dark:text-white">Security & Password</h3>
        <p class="text-xs text-slate-400 dark:text-gray-500">
          Keep your account secure by using a strong password.
        </p>
      </div>

      <button
        @click="isPasswordModal = true"
        class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
          />
        </svg>
        <span>Change Password</span>
      </button>
    </div>

    <!-- Metrics Status Context Info -->
    <div class="flex items-center gap-2">
      <div
        class="inline-flex items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40 p-1"
      >
        <svg
          class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <p class="text-xs font-medium text-slate-500 dark:text-gray-400">
        Last changed:
        <span class="text-slate-700 dark:text-gray-300 font-semibold">{{
          lastPasswordChange || 'Not available'
        }}</span>
      </p>
    </div>

    <!-- Redesigned Change Password Modal -->
    <Modal v-if="isPasswordModal" @close="closeModal">
      <template #body>
        <div
          class="relative w-full max-w-md mx-auto rounded-md bg-white dark:bg-gray-900 shadow-2xl border border-slate-100 dark:border-gray-800 p-3 flex flex-col max-h-[90vh]"
        >
          <!-- Header Actions Section Group -->
          <div
            class="flex items-start justify-between border-b border-slate-100 dark:border-gray-800 pb-4 mb-5"
          >
            <div>
              <h4 class="text-lg font-bold text-slate-900 dark:text-white">Change Password</h4>
              <p class="text-xs text-slate-400 dark:text-gray-500 mt-0.5">
                Enter your current credential settings below to update.
              </p>
            </div>
            <button
              @click="closeModal"
              class="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-800 rounded-md transition-colors cursor-pointer"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Content Forms View Container -->
          <form @submit.prevent="changePassword" class="flex flex-col flex-1 min-h-0">
            <div class="overflow-y-auto pr-1 space-y-2 max-h-[55vh] custom-scrollbar">
              <!-- Current Password Input Box -->
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300">
                  Current Password <span class="text-rose-500">*</span>
                </label>
                <div class="relative">
                  <input
                    v-model="passwordForm.currentPassword"
                    :type="showCurrentPassword ? 'text' : 'password'"
                    required
                    placeholder="Enter current password"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                  <button
                    type="button"
                    @click="showCurrentPassword = !showCurrentPassword"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-gray-300 cursor-pointer"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        v-if="!showCurrentPassword"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                      <path
                        v-else
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- New Password Input Box -->
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300">
                  New Password <span class="text-rose-500">*</span>
                </label>
                <div class="relative">
                  <input
                    v-model="passwordForm.newPassword"
                    :type="showNewPassword ? 'text' : 'password'"
                    required
                    minlength="6"
                    placeholder="Enter new strong password"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                  <button
                    type="button"
                    @click="showNewPassword = !showNewPassword"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-gray-300 cursor-pointer"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        v-if="!showNewPassword"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                      <path
                        v-else
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  </button>
                </div>
                <p class="mt-1 text-[11px] text-slate-400 dark:text-gray-500">
                  Minimum 6 alphabetical or numeric characters required.
                </p>
              </div>

              <!-- Confirm New Password Input Box -->
              <div>
                <label class="mb-2 block text-xs font-semibold text-slate-700 dark:text-gray-300">
                  Confirm New Password <span class="text-rose-500">*</span>
                </label>
                <div class="relative">
                  <input
                    v-model="passwordForm.confirmPassword"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    required
                    minlength="6"
                    placeholder="Verify new chosen password"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                  <button
                    type="button"
                    @click="showConfirmPassword = !showConfirmPassword"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-gray-300 cursor-pointer"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        v-if="!showConfirmPassword"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                      <path
                        v-else
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Modal Footer Controls -->
            <div
              class="flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-gray-800 pt-4 mt-5"
            >
              <button
                @click="closeModal"
                type="button"
                class="inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                :disabled="isSaving"
                class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <svg
                  v-if="isSaving"
                  class="animate-spin h-4 w-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  ></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span>{{ isSaving ? 'Changing...' : 'Change Password' }}</span>
              </button>
            </div>
          </form>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Modal from './Modal.vue'
import { useAuthStore } from '../../stores/authStore'
import api from '../../utils/axios'
import Swal from 'sweetalert2'

const authStore = useAuthStore()
const isPasswordModal = ref(false)
const isSaving = ref(false)
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

// Password form reactive data
const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

// Last password change date
const lastPasswordChange = computed(() => {
  const date =
    (authStore.currentUser as any)?.passwordChangedAt || (authStore.currentUser as any)?.updatedAt
  if (!date) return null
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})

// Close modal and reset form
const closeModal = () => {
  isPasswordModal.value = false
  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  }
  showCurrentPassword.value = false
  showNewPassword.value = false
  showConfirmPassword.value = false
}

// Change password function
const changePassword = async () => {
  // Validation
  if (passwordForm.value.newPassword.length < 6) {
    await Swal.fire({
      icon: 'warning',
      title: 'Validation Error',
      text: 'New password must be at least 6 characters long.',
      confirmButtonColor: '#4F46E5',
    })
    return
  }

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    await Swal.fire({
      icon: 'warning',
      title: "Passwords Don't Match",
      text: 'New password and confirm password must match.',
      confirmButtonColor: '#4F46E5',
    })
    return
  }

  if (passwordForm.value.currentPassword === passwordForm.value.newPassword) {
    await Swal.fire({
      icon: 'warning',
      title: 'Same Password',
      text: 'New password must be different from current password.',
      confirmButtonColor: '#4F46E5',
    })
    return
  }

  isSaving.value = true
  try {
    const response = await api.put('/auth/change-password', {
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword,
    })

    if (response.data.success) {
      closeModal()
      await Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Password changed successfully!',
        confirmButtonColor: '#4F46E5',
        timer: 2000,
      })
    }
  } catch (error: any) {
    console.error('Error changing password:', error)
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text:
        error.response?.data?.message ||
        'Failed to change password. Please check your current password and try again.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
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
  white-space: nowrap;
  transition: background-color 0.2s;
}

.edit-button:hover {
  background-color: #4f46e5;
}
</style>
