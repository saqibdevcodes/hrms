<template>
  <div class="min-h-screen flex items-center justify-center relative overflow-hidden">
    <!-- Background with gradient and pattern -->
    <div
      class="absolute inset-0 bg-gradient-to-br from-blue-200 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900"
    ></div>

    <!-- Animated background shapes -->
    <div class="absolute inset-0 overflow-hidden">
      <div
        class="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-md animate-pulse"
      ></div>
      <div
        class="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-indigo-400/15 to-blue-600/15 rounded-md animate-pulse delay-1000"
      ></div>
      <div
        class="absolute top-1/3 left-1/4 w-32 h-32 bg-gradient-to-br from-purple-400/10 to-pink-400/10 rounded-md animate-bounce delay-2000"
      ></div>
    </div>

    <div class="relative z-10 w-full max-w-md px-4 sm:px-6">
      <div
        class="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200/80 dark:border-gray-800 shadow-xl p-6 sm:p-8 space-y-6"
      >
        <!-- Header / Identity Structure -->
        <div class="text-center space-y-3">
          <div
            class="inline-flex items-center gap-3 bg-slate-50 dark:bg-gray-800/60 border border-slate-100 dark:border-gray-700/50 px-4 py-2 rounded-xl"
          >
            <img class="h-7 w-auto object-contain" src="/images/logo/Iris-Logo-12.png" alt="Iris" />
            <div class="w-px h-4 bg-slate-200 dark:bg-gray-700"></div>
            <span class="text-sm font-bold text-slate-900 dark:text-white tracking-wider"
              >HRMS</span
            >
          </div>

          <div class="space-y-1">
            <h1 class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome back
            </h1>
            <p class="text-sm text-slate-500 dark:text-gray-400">
              Sign in to manage your workplace portal
            </p>
          </div>
        </div>

        <!-- Login Form Block -->
        <form @submit.prevent="handleLogin" class="space-y-4">
          <!-- Email Block Input -->
          <div class="space-y-1.5">
            <label
              for="email"
              class="block text-xs font-semibold text-slate-700 dark:text-gray-300 uppercase tracking-wider"
            >
              Email Address
            </label>
            <div class="relative group">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <MailIcon
                  class="h-4 w-4 text-slate-400 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors"
                />
              </div>
              <input
                id="email"
                v-model="form.email"
                type="email"
                autocomplete="email"
                required
                class="w-full pl-9 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                placeholder="name@company.com"
                :disabled="authStore.isLoading"
              />
            </div>
          </div>

          <!-- Password Block Input -->
          <div class="space-y-1.5">
            <label
              for="password"
              class="block text-xs font-semibold text-slate-700 dark:text-gray-300 uppercase tracking-wider"
            >
              Password
            </label>
            <div class="relative group">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <svg
                  class="h-4 w-4 text-slate-400 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <input
                id="password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                required
                class="w-full pl-9 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                placeholder="••••••••"
                :disabled="authStore.isLoading"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-gray-300 transition-colors"
              >
                <svg
                  v-if="showPassword"
                  class="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L12 12m-2.122-2.122L7.758 7.758M12 12l2.122-2.122m-2.122 2.122L9.878 14.122"
                  />
                </svg>
                <svg v-else class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </button>
            </div>
          </div>

          <!-- Extra Meta Links Grid Row -->
          <div class="flex items-center justify-between pt-0.5">
            <router-link
              to="/forgot-password"
              class="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
            >
              Forgot password?
            </router-link>
          </div>

          <!-- Error Feedback Messaging -->
          <transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-[-4px]"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-[-4px]"
          >
            <div
              v-if="authStore.error"
              class="rounded-xl bg-red-50 dark:bg-red-950/30 p-3.5 border border-red-100 dark:border-red-900/50 flex items-center gap-2.5"
            >
              <svg
                class="h-4 w-4 text-red-500 dark:text-red-400 shrink-0"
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
              <p class="text-xs font-semibold text-red-800 dark:text-red-300 leading-tight">
                {{ authStore.error }}
              </p>
            </div>
          </transition>

          <!-- Core Submit Button CTA -->
          <button
            type="submit"
            :disabled="authStore.isLoading"
            class="w-full inline-flex items-center justify-center py-2.5 px-4 text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm shadow-blue-600/10 hover:shadow-md"
          >
            <span v-if="!authStore.isLoading" class="inline-flex items-center gap-2">
              <span>Sign In</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                ></path>
              </svg>
            </span>
            <span v-else class="inline-flex items-center gap-2">
              <svg
                class="animate-spin h-4 w-4 text-white"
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
              <span>Signing In...</span>
            </span>
          </button>
        </form>

        <!-- Copyright Footer Info -->
        <div class="text-center pt-2 border-t border-slate-100 dark:border-gray-800/60">
          <p
            class="text-[11px] font-medium text-slate-400 dark:text-gray-500 uppercase tracking-wider"
          >
            &copy; {{ new Date().getFullYear() }} Iris Communications.
          </p>
          <span class="text-sm font-bold text-slate-400 animate-pulse tracking-widest">
            Version 2.0
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { MailIcon } from '@/icons'
import type { LoginCredentials } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const form = ref<LoginCredentials & { rememberMe: boolean }>({
  email: '',
  password: '',
  rememberMe: false,
})

const showPassword = ref(false)

const handleLogin = async (event?: Event) => {
  // Ensure form submission is prevented
  if (event) {
    event.preventDefault()
  }

  try {
    console.log('Starting login process...')
    console.log('Form data:', form.value)

    const result = await authStore.login({
      email: form.value.email,
      password: form.value.password,
    })

    console.log('Login result:', result)

    if (result.success) {
      console.log('Login successful, redirecting...')
      // Redirect to dashboard with smooth transition
      router.push('/')
    } else {
      console.log('Login failed:', result.error)
    }
  } catch (error) {
    console.error('Login error:', error)
  }
}

const fillCredentials = (type: 'admin' | 'hr') => {
  if (type === 'admin') {
    form.value.email = 'admin@iris-communications.com'
    form.value.password = 'admin123'
  } else if (type === 'hr') {
    form.value.email = 'hr@iris-communications.com'
    form.value.password = 'hr123123'
  }
}

// Redirect if already authenticated
onMounted(() => {
  if (authStore.isAuthenticated) {
    router.push('/')
  }
})
</script>

<style scoped>
/* Custom animations */
@keyframes float {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

/* Custom shadow */
.shadow-3xl {
  box-shadow: 0 35px 60px -12px rgba(0, 0, 0, 0.25);
}

/* Glassmorphism effect */
.backdrop-blur-xl {
  backdrop-filter: blur(16px);
}
</style>
