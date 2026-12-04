<template>
  <div class="min-h-screen xl:flex">
    <app-sidebar />
    <Backdrop />
    <div
      class="flex-1 min-w-0 transition-all duration-300 ease-in-out"
      :class="[isExpanded || isHovered ? 'lg:ml-[255px]' : 'lg:ml-[78px]']"
    >
      <app-header />
      <div class="p-4 mx-auto max-w-(--breakpoint-3xl) md:py-3">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
import { useSidebar } from '@/composables/useSidebar'
import Backdrop from './Backdrop.vue'
const { isExpanded, isHovered } = useSidebar()
</script>
