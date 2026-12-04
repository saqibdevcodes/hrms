<template>
  <UpcomingFeatureLayout
    title="Onboarding & Department Resources"
    description="Dedicated newcomer onboarding hub that dynamically filters and presents documentation, guidelines, and SOPs specific to each user's assigned department."
    :department-context="true"
    :features="[
      {
        title: 'Dynamic Department Filtering',
        description: 'Automatically matches and displays guidelines, tech stacks, and SOPs for the logged-in user\'s specific department.',
      },
      {
        title: 'Newcomer Onboarding Checklist',
        description: 'Step-by-step welcome guide, IT asset setup instructions, and key team contact lists.',
      },
      {
        title: 'Department Knowledge Base',
        description: 'Centralized repository of departmental workflows, brand assets, code guidelines, and manuals.',
      },
      {
        title: 'HR Approval & Distribution',
        description: 'HR and Department heads can upload and publish new onboarding documents per department.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
