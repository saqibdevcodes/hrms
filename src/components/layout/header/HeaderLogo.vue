<template>
  <router-link to="/" class="lg:hidden">
    <BrandLogo class="w-28" />
  </router-link>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import BrandLogo from '@/components/common/BrandLogo.vue'
</script>
