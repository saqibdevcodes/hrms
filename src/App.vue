<template>
  <ThemeProvider>
    <SidebarProvider>
      <Toast position="bottom-right" />
      <RouterView />
      <TicketNotificationPopup />
      <!-- <RoleSwitcher /> -->
    </SidebarProvider>
  </ThemeProvider>
</template>

<script setup lang="ts">
import ThemeProvider from './components/layout/ThemeProvider.vue'
import SidebarProvider from './components/layout/SidebarProvider.vue'
import RoleSwitcher from './components/RoleSwitcher.vue'
import Toast from 'primevue/toast'
import TicketNotificationPopup from './components/notifications/TicketNotificationPopup.vue'
</script>
