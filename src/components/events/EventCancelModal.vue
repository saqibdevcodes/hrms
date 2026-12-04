<template>
  <div
    v-if="eventStore.showCancelModal"
    class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
  >
    <div
      class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
    >
      <!-- Header -->
      <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-rose-50 dark:bg-rose-950/30 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
            🚫
          </div>
          <div>
            <h3 class="text-base font-bold text-rose-900 dark:text-rose-200">Cancel Event</h3>
            <p class="text-xs text-rose-700/80 dark:text-rose-300/80">Confirm cancellation & notify assigned personnel</p>
          </div>
        </div>

        <button
          @click="eventStore.showCancelModal = false"
          class="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Form Body -->
      <form @submit.prevent="handleConfirmCancel" class="p-6 space-y-4">
        <div v-if="errorMessage" class="p-3 bg-rose-100 text-rose-800 rounded-lg text-xs font-semibold">
          {{ errorMessage }}
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Reason for Cancellation <span class="text-rose-500">*</span>
          </label>
          <textarea
            v-model="cancellationReason"
            rows="3"
            required
            placeholder="Please provide an explicit reason for cancelling this event..."
            class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none"
          ></textarea>
        </div>

        <!-- Footer Actions -->
        <div class="flex justify-end gap-3 pt-2">
          <button
            type="button"
            @click="eventStore.showCancelModal = false"
            class="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-bold hover:bg-slate-300 transition-colors"
          >
            Back
          </button>

          <button
            type="submit"
            :disabled="eventStore.loading"
            class="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-lg text-xs font-bold transition-all shadow flex items-center gap-2"
          >
            <svg v-if="eventStore.loading" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Confirm Cancellation</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useEventStore } from '@/stores/eventStore'

const eventStore = useEventStore()
const cancellationReason = ref('')
const errorMessage = ref('')

watch(
  () => eventStore.showCancelModal,
  (val) => {
    if (val) {
      cancellationReason.value = ''
      errorMessage.value = ''
    }
  },
)

const handleConfirmCancel = async () => {
  if (!cancellationReason.value.trim()) {
    errorMessage.value = 'Cancellation reason is required.'
    return
  }

  if (!eventStore.cancellingEventId) return

  try {
    await eventStore.updateEventStatus(
      eventStore.cancellingEventId,
      'CANCELLED',
      cancellationReason.value.trim(),
    )
    eventStore.showDetailModal = false
  } catch (err: any) {
    errorMessage.value = err.message || 'Failed to cancel event'
  }
}
</script>
