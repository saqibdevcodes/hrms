<template>
  <div class="min-h-screen flex items-center justify-center relative overflow-hidden">
    <!-- Background with gradient and pattern -->
    <div
      class="absolute inset-0 bg-gradient-to-br from-blue-200 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900"
    ></div>

    <!-- Animated background shapes -->
    <div class="absolute inset-0 overflow-hidden">
      <div
        class="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full animate-pulse"
      ></div>
      <div
        class="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-indigo-400/15 to-blue-600/15 rounded-full animate-pulse delay-1000"
      ></div>
      <div
        class="absolute top-1/3 left-1/4 w-32 h-32 bg-gradient-to-br from-purple-400/10 to-pink-400/10 rounded-full animate-bounce delay-2000"
      ></div>
    </div>

    <div class="relative z-10 w-full max-w-md px-6">
      <!-- Card -->
      <div
        class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-8 space-y-8 transform transition-all duration-500 hover:shadow-3xl"
      >
        <!-- Header -->
        <div class="text-center space-y-4">
          <!-- Logo with animation -->
          <div
            class="flex justify-center transform transition-transform duration-500 hover:scale-105"
          >
            <div class="relative">
              <div
                class="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-lg opacity-30 animate-pulse"
              ></div>
              <div
                class="relative bg-gradient-to-r from-blue-100 to-purple-100 p-4 rounded-tl-2xl rounded-tr-2xl flex items-center"
              >
                <img
                  class="w-32 object-cover"
                  src="/images/logo/Iris-Logo-12.png"
                  alt="Iris Communications HRMS"
                />
                <span class="ml-10 text-4xl font-bold text-gray-900 tracking-[7px]">HRMS</span>
              </div>
            </div>
          </div>

          <!-- Title with gradient text -->
          <div class="space-y-2">
            <h1
              class="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent"
            >
              Welcome Back
            </h1>
            <p class="text-gray-600 dark:text-gray-400 font-medium">
              Sign in to Iris Communications HRMS
            </p>
          </div>
        </div>

        <div
          v-if="successMessage"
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
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p class="text-sm font-medium text-green-800 dark:text-green-300">
              {{ successMessage }}
            </p>
          </div>
        </div>

        <!-- Form -->
        <form v-else @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Email Field -->
          <div class="space-y-2">
            <label for="email" class="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Email Address
            </label>
            <div class="relative group">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MailIcon
                  class="h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors duration-200"
                />
              </div>
              <input
                id="email"
                v-model="email"
                type="email"
                autocomplete="email"
                required
                class="block w-full pl-4 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:bg-white/80 dark:hover:bg-gray-700/80"
                placeholder="Enter your email"
                :disabled="isLoading"
              />
            </div>
          </div>

          <!-- Error message -->
          <transition
            enter-active-class="transition duration-300 ease-out"
            enter-from-class="transform scale-95 opacity-0"
            enter-to-class="transform scale-100 opacity-100"
            leave-active-class="transition duration-200 ease-in"
            leave-from-class="transform scale-100 opacity-100"
            leave-to-class="transform scale-95 opacity-0"
          >
            <div
              v-if="error"
              class="rounded-md bg-red-50 dark:bg-red-900/20 p-4 border border-red-200 dark:border-red-800/50"
            >
              <div class="flex items-center">
                <svg
                  class="h-5 w-5 text-red-400 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p class="text-sm font-medium text-red-800 dark:text-red-300">
                  {{ error }}
                </p>
              </div>
            </div>
          </transition>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="isLoading"
            class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-md text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transform transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
          >
            <span v-if="!isLoading" class="flex items-center"> Send Reset Link </span>
            <span v-else class="flex items-center">
              <svg
                class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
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
              Sending...
            </span>
          </button>
        </form>

        <!-- Back to Login -->
        <div class="text-center">
          <router-link
            to="/login"
            class="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors duration-200 flex items-center justify-center"
          >
            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Sign In
          </router-link>
        </div>

        <!-- Footer -->
        <div class="text-center">
          <p class="text-xs text-gray-500 dark:text-gray-400">
            © {{ new Date().getFullYear() }} Iris Communications. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { MailIcon } from '@/icons'
import api from '@/utils/axios'

const email = ref('')
const isLoading = ref(false)
const error = ref('')
const successMessage = ref('')

const handleSubmit = async () => {
  if (!email.value) return

  isLoading.value = true
  error.value = ''
  successMessage.value = ''

  try {
    const response = await api.post('/auth/forgot-password', { email: email.value })
    if (response.data.success) {
      successMessage.value = response.data.message
    }
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to send reset email. Please try again.'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* Custom shadows and effects */
.shadow-3xl {
  box-shadow: 0 35px 60px -12px rgba(0, 0, 0, 0.25);
}

.backdrop-blur-xl {
  backdrop-filter: blur(16px);
}
</style>
