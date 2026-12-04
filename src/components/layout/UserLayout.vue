<template>
  <div class="min-h-screen flex flex-col bg-slate-50/60 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors">
    <!-- Modern Sticky Top Bar Navigation for Employee & Line Manager -->
    <UserTopBar />

    <!-- Main Content Area: Full Width, Responsive, Centered with Breathing Room -->
    <main class="flex-1 w-full max-w-[1700px] mx-auto p-3 sm:p-5 md:p-6 lg:p-8 animate-fade-in">
      <slot></slot>
    </main>
  </div>
</template>

<script setup lang="ts">
import UserTopBar from './UserTopBar.vue'
</script>
