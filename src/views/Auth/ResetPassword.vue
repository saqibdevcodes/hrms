<template>
  <div class="min-h-screen flex items-center justify-center relative overflow-hidden">
    <!-- Background with gradient and pattern -->
    <div
      class="absolute inset-0 bg-gradient-to-br from-blue-200 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900"
    ></div>

    <div class="relative z-10 w-full max-w-md px-6">
      <div
        class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-8 space-y-8"
      >
        <!-- Header -->
        <div class="text-center space-y-4">
          <BrandLogo class="mx-auto w-44" />
          <h1
            class="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent"
          >
            Set New Password
          </h1>
          <p class="text-gray-600 dark:text-gray-400 font-medium">
            Please enter your new password below
          </p>
        </div>

        <div v-if="successMessage" class="space-y-4">
          <div
            class="rounded-md bg-green-50 dark:bg-green-900/20 p-4 border border-green-200 dark:border-green-800/50"
          >
            <div class="flex items-center">
              <svg
                class="h-5 w-5 text-green-400 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <p class="text-sm font-medium text-green-800 dark:text-green-300">
                {{ successMessage }}
              </p>
            </div>
          </div>
          <router-link
            to="/login"
            class="block w-full text-center py-3 px-4 border border-transparent text-sm font-semibold rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            Back to Sign In
          </router-link>
        </div>

        <form v-else @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Password Field -->
          <div class="space-y-2">
            <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300"
              >New Password</label
            >
            <input
              v-model="password"
              type="password"
              required
              class="block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white/50 dark:bg-gray-700/50 focus:ring-2 focus:ring-blue-500"
              placeholder="Enter new password"
            />
          </div>

          <!-- Confirm Password Field -->
          <div class="space-y-2">
            <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300"
              >Confirm Password</label
            >
            <input
              v-model="confirmPassword"
              type="password"
              required
              class="block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white/50 dark:bg-gray-700/50 focus:ring-2 focus:ring-blue-500"
              placeholder="Confirm new password"
            />
          </div>

          <!-- Error Message -->
          <div v-if="error" class="text-red-600 text-sm text-center font-medium">{{ error }}</div>

          <button
            type="submit"
            :disabled="isLoading"
            class="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-md text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {{ isLoading ? 'Resetting...' : 'Reset Password' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BrandLogo from '@/components/common/BrandLogo.vue'
import { useRoute } from 'vue-router'
import api from '@/utils/axios'

const route = useRoute()
const password = ref('')
const confirmPassword = ref('')
const isLoading = ref(false)
const error = ref('')
const successMessage = ref('')

const handleSubmit = async () => {
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match'
    return
  }

  const token = route.query.token as string
  if (!token) {
    error.value = 'Invalid or missing reset token'
    return
  }

  isLoading.value = true
  error.value = ''

  try {
    const response = await api.post('/auth/reset-password', {
      token,
      password: password.value,
    })

    if (response.data.success) {
      successMessage.value = 'Your password has been reset successfully.'
    }
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to reset password'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.backdrop-blur-xl {
  backdrop-filter: blur(16px);
}
</style>
