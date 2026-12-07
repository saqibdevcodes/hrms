<template>
  <span class="inline-flex shrink-0 items-center justify-center rounded-sm bg-white p-1">
    <img
      :src="COMPANY_CONFIG.logos.main"
      alt="Iris Communications — See beyond the data"
      width="621"
      height="285"
      class="block h-auto w-full object-contain"
      decoding="async"
    />
  </span>
</template>

<script setup lang="ts">
import { COMPANY_CONFIG } from '@/config/company'
</script>
