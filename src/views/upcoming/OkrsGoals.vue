<template>
  <UpcomingFeatureLayout
    title="OKRs & Strategic Goals"
    description="Quarterly company Objectives & Key Results (OKRs), department target alignment, and milestone tracking."
    :features="[
      {
        title: 'Company & Department OKRs',
        description: 'Set high-level strategic objectives and cascade key results down to department teams.',
      },
      {
        title: 'Quarterly Target Milestones',
        description: 'Track key result progress indicators with percentage sliders and target check-ins.',
      },
      {
        title: 'Individual PDR Synchronization',
        description: 'Link individual employee performance metrics directly to department OKR goals.',
      },
      {
        title: 'Executive Goal Analytics',
        description: 'Real-time visual dashboard showing company-wide goal progress and bottleneck alerts.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
